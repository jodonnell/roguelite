import { clamp } from "@/src/sim/between"
import { type Blow, createBlows } from "@/src/session/blows"
import type { GameEvent } from "@/src/sim/events"
import { COMES_BACK, WARNS_FOR } from "@/src/sim/candles/backtalker"
import { type FoeName, foes } from "@/src/sim/foes"
import { paceOf } from "./foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { isOpen } from "@/src/sim/foes/opening"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { blowStats } from "@/src/sim/hero"
import { lordDoorIn, sillOf } from "@/src/sim/lordDoors"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { isRefused } from "@/src/sim/refusal"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { canHoldBack, isSent, streakOf, weaponOf } from "./coming"
import { litNow } from "./homeward"
import { createNearing } from "./hunter"
import { createFeet } from "./lucky"
import { createSteps } from "./heroes/steps"
import { createReadiness } from "./readiness"
import type { Maker } from "./voices"
import type { Cue } from "./cues"

/** The steps of the quickest swing, and of the slowest. */
const QUICK_SWING = 13
const SLOW_SWING = 33
/** Coins that come within this time of each other are in a row. */
const ROW_STEPS = STEPS_PER_SECOND * 0.7

/** A foe that waits is asked for a sound this often. */
const BEAT_STEPS = STEPS_PER_SECOND * 0.75

/** A lord is heard through its door this often, and from this far. */
const DOOR_BEAT_STEPS = STEPS_PER_SECOND * 4
const DOOR_FIRST_STEPS = STEPS_PER_SECOND * 0.8
const DOOR_HEARD_WITHIN = 1.2 * SCREEN_WIDTH

/** On which side of the picture something is, which is around the hero. */
const sideIn = ({ hero, rooms, at }: Run, x: number) => {
  const half = SCREEN_WIDTH / 2
  const width = rooms[at].grid[0].length * CELL
  const middle = Math.max(half, Math.min(width - half, hero.x))
  return Math.max(-1, Math.min(1, (x - middle) / half))
}

/** What there was after the last step of a run. */
type Seen = {
  run: Run
  at: number
  colors: readonly number[]
  move: string
  /** How fast the hero fell. */
  falls: number
  ending: Run["ending"]
  kinds: ReadonlyMap<number, FoeName>
  shots: ReadonlySet<Shot>
  /** The lords that lay open. */
  open: ReadonlySet<Foe>
  foes: ReadonlyMap<
    Foe,
    Readonly<
      Pick<Foe, "x" | "mood" | "attack" | "moodSteps" | "hitWall" | "purse">
    >
  >
}

const see = (run: Run): Seen => {
  const { foes: here } = run.rooms[run.at]
  return {
    run,
    at: run.at,
    colors: run.rooms.map(({ color }) => color),
    move: run.hero.move,
    falls: run.hero.vy,
    ending: run.ending,
    kinds: new Map(here.map(({ id, kind }) => [id, kind])),
    shots: new Set(run.shots),
    open: new Set(here.filter((foe) => isOpen(foe, run))),
    foes: new Map(
      here.map((foe) => {
        const { x, mood, attack, moodSteps, hitWall, purse } = foe
        return [foe, { x, mood, attack, moodSteps, hitWall, purse }]
      }),
    ),
  }
}

const leafAt = ({ x, y }: { x: number; y: number }): Maker => `leaf ${x} ${y}`

/** What a leaf crackles is over when it tears, which may be in the same step. */
const ofTorn = ({ events }: Run): Maker[] =>
  events.filter(({ type }) => type === "tear").map(leafAt)

/** What follows on a mood if nothing gets in between. */
const NEXT: Readonly<Record<Foe["mood"], Foe["mood"] | null>> = {
  idle: null,
  windup: "strike",
  strike: "rest",
  rest: null,
}

/** The nearest foe to a place that can guard itself: the blow was on that one. */
const guardAt = ({ x, y }: { x: number; y: number }, run: Run): FoeName => {
  const awayOf = (foe: Foe) => Math.hypot(foe.x - x, foe.y - foe.height / 2 - y)
  const [nearest] = run.rooms[run.at].foes
    .filter(({ kind }) => (foes[kind] as FoeKind).guards)
    .sort((a, b) => awayOf(a) - awayOf(b))
  return nearest?.kind ?? "buttress"
}

const LIGHT_HEFT = 0.15
/** As heavy as this is what isn't a blow of the hero's own, if it harms as much as one. */
const LIKE_A_BLOW = 0.4

/** By what it does to this hero's foes, and not by numbers, which grow with the castle. */
const heftOf = (
  hit: Extract<GameEvent, { type: "foeHit" }>,
  { stats }: Run,
  blow: Blow | null,
) => {
  if (hit.isLight) return LIGHT_HEFT
  if (hit.isCrit) return 1
  if (blow?.foes.includes(hit.foe)) return blow.weight
  return clamp((hit.damage / stats.damage) * LIKE_A_BLOW, LIGHT_HEFT, 1)
}

/** Whether a boss comes down from the ceiling just now. */
const isFallingIn = ({ kind, attack, mood }: Foe) =>
  "fallsIn" in foes[kind] && attack === "" && mood === "idle"

const windupOf = ({ hero, stats }: Run) => blowStats(hero, stats).windup

/** Listens to runs. It is asked after each step, and only then. */
export const createRunListener = () => {
  let seen: Seen | null = null
  let row = 0
  let sinceCoin = Infinity
  const blowIn = createBlows()
  /** For how long the hero has been in a room with a great door. */
  let doorSteps = 0
  /** A swing has begun that can be held back, and has not been let go. */
  let isHeldBack = false
  const readyNow = createReadiness()
  const stepNow = createSteps()
  const nearingNow = createNearing()
  const footNow = createFeet()

  const swingOf = (run: Run, windupSteps: number): Cue => {
    const { windup, active, recovery, cuts } = blowStats(run.hero, run.stats)
    const steps = windup + active + recovery - QUICK_SWING
    const heft = clamp(steps / (SLOW_SWING - QUICK_SWING), 0, 1)
    const windupSeconds = windupSteps / STEPS_PER_SECOND
    const side = sideIn(run, run.hero.x)
    const weapon = weaponOf(run)
    const own = { hero: run.heir.hero, stage: run.hero.chain }
    return { type: "swing", side, heft, windupSeconds, cuts, weapon, ...own }
  }

  /** The swing that was held back, in the step in which it is let go. */
  const ofLetGo = (run: Run): Cue[] => {
    const { move, moveSteps } = run.hero
    if (move !== "swing") isHeldBack = false
    if (!isHeldBack || moveSteps < windupOf(run)) return []
    isHeldBack = false
    return [swingOf(run, 0)]
  }

  const ofEvent = (
    event: GameEvent,
    run: Run,
    before: Seen,
    blow: Blow | null,
  ): Cue => {
    const side = sideIn(run, event.x)
    const { heir } = run
    switch (event.type) {
      case "swing":
        return swingOf(run, windupOf(run))
      case "foeHit": {
        const foe = before.kinds.get(event.foe) ?? "biter"
        const ring = run.rooms[run.at].foes.find(({ id }) => id === event.foe)
          ?.mind?.ring
        const byItself = run.events.some(
          (other) => other.type === "burst" && isSent(other.shot),
        )
        const weapon = byItself ? null : weaponOf(run)
        const streak = streakOf(run)
        const isOwn = !byItself && !weapon && run.hero.move === "swing"
        return {
          type: "foeHit",
          side,
          foe,
          damage: event.damage,
          heft: heftOf(event, run, blow),
          ...(event.isCrit && { isCrit: true }),
          ...(event.isBorne && { isBorne: true }),
          ...(event.isDull && { isDull: true }),
          ...(ring !== undefined && { ring }),
          weapon,
          streak,
          hero: isOwn ? heir.hero : null,
        }
      }
      case "crack": {
        const { foes: here } = run.rooms[run.at]
        const cracks = Math.max(0, ...here.map((foe) => foe.cracks))
        return { type: "crack", side, cracks }
      }
      case "thud": {
        const hasLanded = run.rooms[run.at].foes.some(isFallingIn)
        return hasLanded ? { type: "bossLanded", side } : { ...event, side }
      }
      case "rustle": {
        const { length } = event
        return { type: "rustle", side, length, voices: [leafAt(event)] }
      }
      case "ring": {
        const hasWarded = run.rooms[run.at].foes.length > 1
        return { type: "ring", side, hasWarded }
      }
      case "land": {
        const fall = clamp(before.falls / run.stats.fallSpeed, 0, 1)
        return { type: "land", side, hero: heir.hero, fall, part: run.part }
      }
      case "dash":
        return { type: "dash", side, hero: heir.hero }
      case "clang":
        return { type: "clang", side, foe: guardAt(event, run) }
      case "heroHurt":
        return { type: "heroHurt", side, hero: heir.hero }
      case "coin":
        row = sinceCoin < ROW_STEPS ? row + 1 : 0
        sinceCoin = 0
        return { type: "coin", side, row }
      default:
        return { ...event, side }
    }
  }

  const ofFoes = (run: Run, { foes: were }: Seen): Cue[] =>
    run.rooms[run.at].foes.flatMap((foe): Cue[] => {
      const { kind, attack, mood, moodSteps, x, id } = foe
      const was = were.get(foe)
      const side = sideIn(run, x)
      const voices = [id]
      if (mood === "idle") {
        // A blow or a freeze is no reason to begin again.
        const isNew = moodSteps > (was?.moodSteps ?? moodSteps)
        if (!isNew || moodSteps % BEAT_STEPS !== 0) return []
        const beat = moodSteps / BEAT_STEPS
        const isLaden = foe.purse > 0
        return [
          { type: "foeIdle", side, foe: kind, beat, isLaden, attack, voices },
        ]
      }
      // Two that do something together may get ready for one thing after the other.
      const isAgain = mood === "windup" && moodSteps < (was?.moodSteps ?? 0) - 1
      if (mood === was?.mood && attack === was.attack && !isAgain) return []
      const turn = foe.reign?.beat ?? foe.bond?.beat ?? 0
      const told = { side, foe: kind, attack, voices }
      if (mood === "windup") {
        return [{ type: "foeWindup", pace: paceOf(foe), turn, ...told }]
      }
      if (mood === "strike") {
        return [{ type: "foeStrike", turn, ...told }]
      }
      if (mood === "rest") {
        const hasRammed = !!was?.hitWall
        return [{ type: "foeRest", hasRammed, ...told }]
      }
      return []
    })

  /** The same for every lord: whoever has learned it at the first knows it at all. */
  const ofOpened = (run: Run, { open }: Seen): Cue[] =>
    run.rooms[run.at].foes
      .filter((foe) => !open.has(foe) && isOpen(foe, run))
      .map(({ kind, x }) => ({
        type: "opens",
        side: sideIn(run, x),
        foe: kind,
      }))

  /** The foes that were broken off in what they did, or that are gone. */
  const ofHushed = (run: Run, { at, foes: were }: Seen): Cue[] => {
    if (run.at !== at) return [{ type: "hush", side: 0, voices: "all" }]
    const here = new Set(run.rooms[at].foes)
    const voices = [...were]
      .filter(([foe, { mood, attack }]) => {
        if (!here.has(foe)) return true
        // An attack goes from its wind-up to its rest without a break.
        const isSame = foe.attack === attack
        if (isSame && NEXT[mood] === foe.mood) return false
        return foe.mood !== mood || (mood !== "idle" && !isSame)
      })
      .map(([{ id }]) => id)
    return voices.length > 0 ? [{ type: "hush", side: 0, voices }] : []
  }

  const ofPurses = (run: Run, { at, foes: were }: Seen): Cue[] => {
    if (run.at !== at) return []
    const here = new Set(run.rooms[at].foes)
    return [...were]
      .filter(([foe, { purse }]) => purse > 0 && !here.has(foe))
      .map(([, { x, purse }]) => {
        return { type: "goldBack", side: sideIn(run, x), value: purse }
      })
  }

  const ofShots = (run: Run, { shots }: Seen): Cue[] =>
    run.shots
      .filter((shot) => shot.look === "puddle" && !shots.has(shot))
      .map(({ x }) => ({ type: "wax", side: sideIn(run, x) }))

  const whistled = new WeakSet<Shot>()
  const ofFalling = (run: Run): Cue[] =>
    run.shots
      .filter((shot) => {
        const { isFriendly, isDown, damage, gravity, vy } = shot
        const isTurning = vy > 0 && vy <= gravity
        if (isFriendly || isDown || damage === 0 || !isTurning) return false
        if (whistled.has(shot)) return false
        whistled.add(shot)
        return true
      })
      .map(({ x }) => ({ type: "whistle", side: sideIn(run, x) }))

  /** A blow of the hero's own is about to come back: see `backtalker.ts`. */
  const ofEchoes = (run: Run): Cue[] =>
    run.candles.echoes
      .filter(({ age }) => age === COMES_BACK - WARNS_FOR)
      .map(({ x, y }) => {
        const told = { candle: "backtalker", what: "warns", reach: 90 } as const
        return { type: "candle", ...told, x, y, side: sideIn(run, x) }
      })

  /** It is heard from the door behind which it is. */
  const ofHunter = (run: Run): Cue[] => {
    const nearing = nearingNow(run)
    if (!nearing) return []
    const { near, door } = nearing
    const box = door === null ? null : run.rooms[run.at].doors[door].box
    const side = box ? sideIn(run, (box.left + box.right) / 2) : 0
    return [{ type: "hunterNears", side, near }]
  }

  const ofLucky = (run: Run): Cue[] => {
    const foot = footNow(run)
    if (!foot) return []
    const { x, heft, drops } = foot
    return [{ type: "luckyFoot", side: sideIn(run, x), heft, drops }]
  }

  /** What is heard of a lord through its door, while nobody has opened that. */
  const ofLordDoor = (run: Run, before: Seen): Cue[] => {
    const door = lordDoorIn(run)
    if (run.at !== before.at) doorSteps = 0
    if (door?.state !== "shut" || run.ending) return []
    doorSteps += 1
    const { hero } = run
    const x = sillOf(door)
    const far = Math.hypot(hero.x - x, hero.y - door.box.bottom)
    const near = 1 - far / DOOR_HEARD_WITHIN
    const since = doorSteps - DOOR_FIRST_STEPS
    if (near < 0 || since < 0 || since % DOOR_BEAT_STEPS !== 0) return []
    const beat = since / DOOR_BEAT_STEPS
    const side = sideIn(run, x)
    return [{ type: "throughDoor", side, lord: door.lord, beat, near }]
  }

  const ofRoom = (run: Run, before: Seen): Cue[] => {
    const { at, ending, rooms } = run
    if (ending === "won") {
      if (!before.ending) return [{ type: "won", side: 0 }]
      const lit = litNow(run)
      return lit ? [{ type: "castleLit", ...lit }] : []
    }
    const cues: Cue[] = []
    const { color, foes: here } = rooms[at]
    if (color > before.colors[at]) {
      if (color >= 1)
        cues.push({ type: "roomCleared", side: 0, foes: rooms[at].lostFoes })
      else cues.push({ type: "colorGrew", side: 0, color })
    }
    const isLord = ({ kind }: Foe) => !!(foes[kind] as FoeKind).isBoss
    const lord = here.find(isLord)
    if (at !== before.at && lord) {
      cues.push({
        type: "bossWoke",
        side: 0,
        falls: "fallsIn" in foes[lord.kind],
      })
    }
    return cues
  }

  return (run: Run): Cue[] => {
    const before = seen?.run === run ? seen : see(run)
    sinceCoin += 1
    const side = sideIn(run, run.hero.x)
    // First of all, as a foe that is broken off may begin something new.
    const cues = ofHushed(run, before)
    const blow = blowIn(run)
    const torn = ofTorn(run)
    if (torn.length > 0) cues.push({ type: "hush", side: 0, voices: torn })
    for (const event of run.events) {
      if (event.type === "rustle" && torn.includes(leafAt(event))) continue
      // The witch hardly moves her staff: what comes out of it is heard instead.
      const isCast = run.stats.ownAttack === "foxglove"
      if (event.type === "swing" && isCast) continue
      if (event.type === "swing" && canHoldBack(run)) {
        isHeldBack = true
        continue
      }
      cues.push(ofEvent(event, run, before, blow))
      if (isRefused(event, run)) cues.push({ type: "noWayDown", side })
    }
    if (blow && (blow.isLarge || blow.isLast || blow.isGong)) {
      const what = blow.isGong ? "gong" : blow.isLast ? "last" : "large"
      // It comes first, as the hit is to wait for the breath before it.
      const at = cues.findIndex(({ type }) => type === "foeHit")
      cues.splice(Math.max(0, at), 0, { type: "heavyBlow", side, what })
    }
    const foot = stepNow(run)
    if (foot) {
      const { heir, part } = run
      cues.push({ type: "footstep", side, hero: heir.hero, part, ...foot })
    }
    const ready = readyNow(run)
    if (ready) cues.push({ type: "knackReady", side, hero: ready })
    cues.push(...ofLetGo(run))
    if (run.hero.move === "plunge" && before.move !== "plunge") {
      cues.push({ type: "plunge", side })
    }
    if (run.ending === "fallen" && !before.ending) {
      cues.push({ type: "heroFell", side })
    }
    cues.push(
      ...ofFoes(run, before),
      ...ofOpened(run, before),
      ...ofPurses(run, before),
      ...ofShots(run, before),
      ...ofFalling(run),
      ...ofEchoes(run),
      ...ofHunter(run),
      ...ofLucky(run),
      ...ofRoom(run, before),
      ...ofLordDoor(run, before),
    )
    seen = see(run)
    return cues
  }
}
