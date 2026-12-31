import type { Game, Screen } from "@/src/session/game"
import { isRecord } from "@/src/session/record"
import { tollsBy } from "@/src/session/opening"
import type { GameEvent } from "@/src/sim/events"
import { COMES_BACK, WARNS_FOR } from "@/src/sim/candles/backtalker"
import { type FoeName, foes } from "@/src/sim/foes"
import { paceOf } from "./foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { blowStats } from "@/src/sim/hero"
import type { EndingPart } from "@/src/sim/endings"
import type { HeroName } from "@/src/sim/heroes"
import { lordDoorIn, sillOf } from "@/src/sim/lordDoors"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { isRefused } from "@/src/sim/refusal"
import type { RoomName } from "@/src/sim/rooms"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { canHoldBack, isSent, streakOf, weaponOf } from "./coming"
import { litNow } from "./homeward"
import { createReadiness } from "./readiness"
import type { Maker } from "./voices"

/*
 * Finds out what is to be heard, by looking at the game after each step and at
 * what was there before it. The rules know nothing of it.
 */

/** It can be broken off by a "hush" of all who make it. */
type Voiced = { voices: readonly Maker[] }
/** With what the hero did it: something found, or null for its own weapon. */
type Armed = { weapon: string | null }
type OfFoe = Voiced & { foe: FoeName; attack: string }

/** The events that a cue tells in another way. */
type Retold =
  | "ring"
  | "rustle"
  | "dash"
  | "swing"
  | "clang"
  | "foeHit"
  | "heroHurt"
  | "coin"

/** Something to be heard, on this side: from -1, the left edge, to 1. */
export type Cue = Readonly<
  { side: number } & (
    | Exclude<GameEvent, { type: Retold }>
    /** `heft` is 0 for knives and 1 for a millstone. */
    | (Armed & {
        type: "swing"
        heft: number
        windupSeconds: number
        cuts: number
        /** Whose own weapon it is, and which of its blows in a row. */
        hero: HeroName
        stage: number
      })
    /** What only this hero can do is at hand again. */
    | { type: "knackReady"; hero: HeroName }
    | { type: "dash"; hero: HeroName }
    /** What found weapons do beside that. */
    | { type: "charged" | "toll" | "catch" | "scoop" | "serve" | "found" }
    | (Armed & { type: "take" })
    | { type: "plunge" }
    /** The hero wants to go down through a floor that is solid, and jumps. */
    | { type: "noWayDown" }
    /** `streak` is how many hits went before it, if the weapon counts them. */
    | (Armed & {
        type: "foeHit"
        foe: FoeName
        damage: number
        isCrit?: true
        streak: number
        /** Whose own weapon it was, or null if something else has hit. */
        hero: HeroName | null
      })
    /** It waits. This comes again and again, and `beat` counts it. */
    | (Voiced & {
        type: "foeIdle"
        foe: FoeName
        beat: number
        isLaden: boolean
        attack: string
      })
    /**
     * `pace` is how long it takes now, as a part of what it usually does. `turn`
     * counts, from 0, what a champion or a pair of foes gets ready for in a row.
     */
    | ({ type: "foeWindup"; pace: number; turn: number } & OfFoe)
    | ({ type: "foeStrike"; turn: number } & OfFoe)
    /** It has done what it could. It may be that a wall has stopped it. */
    | ({ type: "foeRest"; hasRammed: boolean } & OfFoe)
    /** What these had begun to say has no more reason. */
    | { type: "hush"; voices: readonly Maker[] | "all" }
    /** A leaf, this many cells long, begins to give way. */
    | (Voiced & { type: "rustle"; length: number })
    /** A dingle rings, which does nothing if there is nobody to ward. */
    | { type: "ring"; hasWarded: boolean }
    /** The boss's bell cracks further, for the first or the second time. */
    | { type: "crack"; cracks: number }
    /** Burning wax spreads to one more place. */
    | { type: "wax" }
    /** A blow on what guards this foe, which did nothing. */
    | { type: "clang"; foe: FoeName }
    | { type: "heroHurt"; hero: HeroName }
    | { type: "heroFell" }
    /** A foe fell that had taken this much of the hero's gold. */
    | { type: "goldBack"; value: number }
    /** `row` tells how many were picked up just before it. */
    | { type: "coin"; row: number }
    | { type: "colorGrew"; color: number }
    /** It has all its color, and this many foes had held it. */
    | { type: "roomCleared"; foes: number }
    /**
     * Something of a lord is heard through its shut door, again and again: `beat`
     * counts that, and `near` is 1 right before it, and 0 far off.
     */
    | { type: "throughDoor"; lord: RoomName; beat: number; near: number }
    /** The hero comes to the boss, which may still have to come down. */
    | { type: "bossWoke"; falls: boolean }
    | { type: "bossLanded" }
    | { type: "won" }
    /** Light runs from the last room through the castle. See `homeward.ts`. */
    | { type: "castleLit"; left: number; part: number; lit: number }
    /** The hero has more gold than anybody of the family ever brought home. */
    | { type: "record" }
    /** On the pages between runs. */
    /** The title is left. */
    | { type: "begun" }
    /** An heir by its number, or null for anything else that can be chosen. */
    | { type: "chose"; heir: number | null }
    | { type: "turnedPage" }
    /** `level` counts all that was ever bought. This may be the last there is of it. */
    | { type: "bought"; level: number; isFull: boolean }
    | { type: "tooDear" }
    /** A part of the end of the story is told. */
    | { type: "told"; part: EndingPart }
    /** The castle of the day, the chronicle and the wardrobe are opened. */
    | { type: "dayBroke" | "chronicleOpened" | "wardrobeOpened" }
    /** The options wait for a key, and what came of it. */
    | { type: "waitsForKey" | "keySet" | "keyRefused" | "keysReset" }
    /** A candle at the gate was lit, or put out. So many burn now. */
    | { type: "candleLit"; count: number; isOut: boolean }
    /** A light flies to the family's window, and is there. */
    | (Voiced & { type: "lightLeft" })
    | { type: "lightCame"; hasWon: boolean }
    | { type: "setOut" }
    | { type: "paused"; isPaused: boolean }
  )
>

/**
 * Makes one of the cues of a step that are the same but for their side, as when a
 * blow fells three foes. All of them at once would only be louder, not more.
 */
export const mergeCues = (cues: readonly Cue[]): Cue[] => {
  const alike = new Map<string, Cue[]>()
  for (const cue of cues) {
    const key = JSON.stringify({ ...cue, side: 0, x: 0, y: 0, voices: 0 })
    alike.set(key, [...(alike.get(key) ?? []), cue])
  }
  return [...alike.values()].map((same) => {
    const sides = same.reduce((sum, { side }) => sum + side, 0)
    const merged = { ...same[0], side: sides / same.length }
    if (!("voices" in merged) || merged.type === "hush") return merged
    const voices = same.flatMap((cue) =>
      "voices" in cue && cue.voices !== "all" ? cue.voices : [],
    )
    return { ...merged, voices }
  })
}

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
const clamp = (value: number) => Math.max(0, Math.min(1, value))

/** What there was after the last step of a run. */
type Seen = {
  run: Run
  at: number
  colors: readonly number[]
  move: string
  ending: Run["ending"]
  kinds: ReadonlyMap<number, FoeName>
  shots: ReadonlySet<Shot>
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
    ending: run.ending,
    kinds: new Map(here.map(({ id, kind }) => [id, kind])),
    shots: new Set(run.shots),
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

/** Whether a boss comes down from the ceiling just now. */
const isFallingIn = ({ kind, attack, mood }: Foe) =>
  "fallsIn" in foes[kind] && attack === "" && mood === "idle"

const windupOf = ({ hero, stats }: Run) => blowStats(hero, stats).windup

/** Listens to runs. It is asked after each step, and only then. */
const createRunListener = () => {
  let seen: Seen | null = null
  let row = 0
  let sinceCoin = Infinity
  /** For how long the hero has been in a room with a great door. */
  let doorSteps = 0
  /** A swing has begun that can be held back, and has not been let go. */
  let isHeldBack = false
  const readyNow = createReadiness()

  const swingOf = (run: Run, windupSteps: number): Cue => {
    const { windup, active, recovery, cuts } = blowStats(run.hero, run.stats)
    const steps = windup + active + recovery - QUICK_SWING
    const heft = clamp(steps / (SLOW_SWING - QUICK_SWING))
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

  const ofEvent = (event: GameEvent, run: Run, before: Seen): Cue => {
    const side = sideIn(run, event.x)
    const { heir } = run
    const name: string = event.type
    if (name === "take") return { type: "take", side, weapon: weaponOf(run) }
    switch (event.type) {
      case "swing":
        return swingOf(run, windupOf(run))
      case "foeHit": {
        const foe = before.kinds.get(event.foe) ?? "biter"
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
          ...(event.isCrit && { isCrit: true }),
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

  /** A blow of the hero's own is about to come back: see `backtalker.ts`. */
  const ofEchoes = (run: Run): Cue[] =>
    run.candles.echoes
      .filter(({ age }) => age === COMES_BACK - WARNS_FOR)
      .map(({ x, y }) => {
        const told = { candle: "backtalker", what: "warns", reach: 90 } as const
        return { type: "candle", ...told, x, y, side: sideIn(run, x) }
      })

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
      cues.push(ofEvent(event, run, before))
      if (isRefused(event, run)) cues.push({ type: "noWayDown", side })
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
      ...ofPurses(run, before),
      ...ofShots(run, before),
      ...ofEchoes(run),
      ...ofRoom(run, before),
      ...ofLordDoor(run, before),
    )
    seen = see(run)
    return cues
  }
}

const sumOf = (levels: Game["legacy"]["levels"]) =>
  Object.values(levels).reduce((sum, level) => sum + level, 0)

/** How much the family has made to wear, and kept of what was found. */
const madeOf = ({ has, pegs }: Game["legacy"]["gear"]) =>
  Object.values(has).reduce((sum, tier) => sum + tier + 1, pegs)

/** What the pages are like now, to see later what has changed. */
const lookAt = (screen: Screen, { levels, lit, gear }: Game["legacy"]) => ({
  lit: lit.length,
  name: screen.name,
  part: screen.name === "ending" ? screen.part : null,
  /** Whether the light has come to the window, or null without a light. */
  hasLight: screen.name === "summary" ? screen.hasLight : null,
  refusals: "refusals" in screen ? screen.refusals : 0,
  hasWon: screen.name === "summary" && screen.run.ending === "won",
  levels: { ...levels },
  chosen: "chosen" in screen ? screen.chosen : null,
  isPaused: screen.name === "run" && screen.isPaused,
  bought: sumOf(levels) + madeOf(gear),
  /** What is put on or taken off, and what the family points at to keep. */
  outfit: Object.values(gear.outfit).join(),
  kept: screen.name === "keep" ? screen.kept.length : 0,
  tolls: screen.name === "opening" ? tollsBy(screen.steps) : 0,
})

/** These don't turn like any other page. */
const OPENED = {
  daily: "dayBroke",
  chronicle: "chronicleOpened",
  wardrobe: "wardrobeOpened",
} as Partial<
  Record<Screen["name"], "dayBroke" | "chronicleOpened" | "wardrobeOpened">
>

/** Who makes the sound of the light that flies. */
const LIGHT: readonly Maker[] = ["light"]

/** Listens to a game. It is asked after each step, and only then. */
export const createListener = (first: Game) => {
  const listenToRun = createRunListener()
  let before = lookAt(first.screen, first.legacy)
  /** The run whose gold is listened to, and whether it was a record already. */
  let richest: { run: Run; wasMost: boolean } | null = null

  const ofRecord = (run: Run, { family }: Game["legacy"]): Cue[] => {
    const isMost = isRecord(run.gold, family)
    const isNew = isMost && richest?.run === run && !richest.wasMost
    const wasMost = richest?.run === run && richest.wasMost
    richest = { run, wasMost: isMost || wasMost }
    return isNew && !run.ending ? [{ type: "record", side: 0 }] : []
  }

  const ofPages = (now: typeof before): Cue[] => {
    const side = 0
    if (now.name !== before.name) {
      if (now.name === "run") return [{ type: "setOut", side }]
      const hush: Cue = { type: "hush", side, voices: "all" }
      const opened = OPENED[now.name]
      if (opened) return [hush, { type: opened, side }]
      if (now.part) return [hush, { type: "told", part: now.part, side }]
      const turned: Cue = { type: "turnedPage", side }
      if (before.name === "title") return [{ type: "begun", side }]
      if (before.name !== "run") return [turned]
      const light: Cue = { type: "lightLeft", side, voices: LIGHT }
      return now.hasLight === false ? [hush, turned, light] : [hush, turned]
    }
    if (now.tolls > before.tolls) return [{ type: "toll", side }]
    if (now.hasLight && !before.hasLight) {
      // It may have been hurried on its way.
      const { hasWon } = now
      return [
        { type: "hush", side, voices: LIGHT },
        { type: "lightCame", side, hasWon },
      ]
    }
    if (now.isPaused !== before.isPaused) {
      return [{ type: "paused", isPaused: now.isPaused, side }]
    }
    if (now.chosen !== before.chosen) {
      const heir = typeof now.chosen === "number" ? now.chosen : null
      return [{ type: "chose", side, heir }]
    }
    if (now.lit !== before.lit) {
      return [
        {
          type: "candleLit",
          side,
          count: now.lit,
          isOut: now.lit < before.lit,
        },
      ]
    }
    if (now.bought > before.bought) {
      const isFull = (Object.keys(upgrades) as UpgradeName[]).some(
        (name) =>
          now.levels[name] !== before.levels[name] &&
          now.levels[name] === upgrades[name].levels,
      )
      return [{ type: "bought", level: now.bought, side, isFull }]
    }
    if (now.outfit !== before.outfit || now.kept !== before.kept) {
      return [{ type: "chose", side, heir: null }]
    }
    return now.refusals > before.refusals ? [{ type: "tooDear", side }] : []
  }

  return ({ screen, legacy }: Game): Cue[] => {
    const now = lookAt(screen, legacy)
    const cues = ofPages(now)
    before = now
    // While it is paused, the events of its last step are still there.
    if (screen.name !== "run" || screen.isPaused) return cues
    const ofGold = ofRecord(screen.run, legacy)
    return [...cues, ...listenToRun(screen.run), ...ofGold]
  }
}
