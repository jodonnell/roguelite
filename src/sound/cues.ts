import type { Game, Screen } from "@/src/session/game"
import type { GameEvent } from "@/src/sim/events"
import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import type { FindName } from "@/src/sim/finds"
import type { Thing } from "@/src/sim/finds/find"
import type { FurnitureName } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"
import type { HeroName } from "@/src/sim/heroes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Shot, ShotLook } from "@/src/sim/shots"
import { rooms as templates } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { WeaponName } from "@/src/sim/weapons"
import { bitOf } from "./furniture/going"
import type { Ground } from "./heroes/feet"
import { litNow } from "./homeward"
import type { Maker } from "./voices"

/*
 * Finds out what is to be heard, by looking at the game after each step and at
 * what was there before it. The rules know nothing of it.
 */

/** It can be broken off by a "hush" of all who make it. */
type Voiced = { voices: readonly Maker[] }
/** With what the hero did it: something found, or null for its own weapon. */
type Armed = { weapon: WeaponName | null }
type OfFoe = Voiced & { foe: FoeName; attack: string }

/** The events that a cue tells in another way. */
type Retold =
  | "ring"
  | "rustle"
  | "swing"
  | "clang"
  | "foeHit"
  | "heroHurt"
  | "coin"
  | "furniture"
  | "burst"
  | "honk"
  | "seam"
  | "thud"
  | "find"
  | "take"
  | "pump"
  | "land"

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
      })
    /** What found weapons do beside that. */
    | (Armed & { type: "take" })
    | { type: "plunge" }
    | { type: "land"; on: Ground }
    /** The hero walks. `way` is 1 up a slope, and -1 down. */
    | { type: "step"; on: Ground; way: -1 | 0 | 1; nth: number }
    /** `streak` is how many hits went before it, if the weapon counts them. */
    | (Armed & {
        type: "foeHit"
        foe: FoeName
        damage: number
        streak: number
        /** By a dash, and not by a blow. */
        byThorns: boolean
      })
    /** It waits. This comes again and again, and `beat` counts it. */
    | (Voiced & {
        type: "foeIdle"
        foe: FoeName
        beat: number
        isLaden: boolean
      })
    /** `pace` is how long it takes now, as a part of what it usually does. */
    | ({ type: "foeWindup"; pace: number } & OfFoe)
    | ({ type: "foeStrike" } & OfFoe)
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
    /** What a shot does, by its look. See `shots.ts`. */
    | {
        type: "shot"
        look: ShotLook
        does: "hangs" | "flies" | "hops" | "bursts"
        count: number
        nth: number
      }
    /** The Eiderdowager honks. */
    | { type: "honk"; how: "low" | "high" | "grand" }
    /** So many of her seams have burst by now. */
    | { type: "seam"; seams: number }
    /** Something heavy comes down: this foe, or null for anything else. */
    | { type: "thud"; foe: FoeName | null; attack: string }
    /** The bellows pumps the pipe, and has done so this often in a row. */
    | { type: "pump"; nth: number }
    /** Neither the bellows nor the pipe is left. */
    | { type: "inTune" }
    /** What a find does. See `finds/voice.ts`. */
    | {
        type: "find"
        find: FindName
        does: "acts" | "comes" | "opens"
        count: number
      }
    | { type: "findCounts"; find: FindName; count: number; isMore: boolean }
    /** `nth` and `throws` are explained in `furniture/voice.ts`. */
    | {
        type: "furniture"
        piece: FurnitureName
        what: string
        nth: number
        throws: number
      }
    /** A bit more of what furniture goes on doing. See `furniture/going.ts`. */
    | {
        type: "furnitureGoes"
        piece: FurnitureName
        state: string
        bit: number
      }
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
    /** The hero comes to the boss, which may still have to come down. */
    | { type: "bossWoke"; foe: FoeName; falls: boolean }
    | { type: "bossLanded" }
    | { type: "won" }
    /** Light runs from the last room through the castle. See `homeward.ts`. */
    | { type: "castleLit"; left: number; part: number; lit: number }
    /** On the pages between runs. */
    /** The title is left. */
    | { type: "begun" }
    /** An heir by its number, or null for anything else that can be chosen. */
    | { type: "chose"; heir: number | null }
    | { type: "turnedPage" }
    /** `level` counts all that was ever bought. This may be the last there is of it. */
    | { type: "bought"; level: number; isFull: boolean }
    | { type: "tooDear" }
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

/** What the hero sends out that hits by itself, and not with its weapon. */
const SENT: readonly ShotLook[] = ["firefly", "soup"]

/** A foe that waits is asked for a sound this often. */
const BEAT_STEPS = STEPS_PER_SECOND * 0.75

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
  /** The shots, and whether they still hung and waited. */
  shots: ReadonlyMap<Shot, boolean>
  /** To how many foes each could still fly on. */
  helpings: ReadonlyMap<Shot, number>
  /** How far each thing of a find reached, and what the finds had counted. */
  things: ReadonlyMap<Thing, number>
  tallies: Run["finds"]["tallies"]
  /** What each piece of furniture was at. */
  pieces: ReadonlyMap<Piece, string>
  foes: ReadonlyMap<
    Foe,
    Readonly<
      Pick<Foe, "x" | "mood" | "attack" | "moodSteps" | "hitWall" | "purse">
    >
  >
}

const isWaiting = ({ waits, age }: Shot) => !!waits && age <= waits

/** How far the hero gets with a step, as it is drawn. */
const STRIDE = CELL * 1.25

const groundOf = ({ hero, castle, at }: Run): Ground => {
  if (!hero.tilt) return "flat"
  const { slopes }: RoomTemplate = templates[castle.rooms[at].template]
  return slopes === "stairs" ? "stairs" : "ramp"
}

/** The bit of its state that a piece is at, in a word. */
const wordOf = (piece: Piece) => `${piece.state} ${bitOf(piece)}`

const see = (run: Run): Seen => {
  const { foes: here, pieces } = run.rooms[run.at]
  return {
    run,
    at: run.at,
    colors: run.rooms.map(({ color }) => color),
    move: run.hero.move,
    ending: run.ending,
    kinds: new Map(here.map(({ id, kind }) => [id, kind])),
    shots: new Map(run.shots.map((shot) => [shot, isWaiting(shot)])),
    helpings: new Map(run.shots.map((shot) => [shot, shot.helpings])),
    things: new Map(run.finds.things.map((thing) => [thing, thing.reach])),
    tallies: { ...run.finds.tallies },
    pieces: new Map(pieces.map((piece) => [piece, wordOf(piece)])),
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

const ladyOf = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "eiderdowager")

const DUET: readonly FoeName[] = ["huffkin", "treble"]
/** Whether the bellows has only just begun to pump. */
const isFirstPump = (run: Run): boolean =>
  run.rooms[run.at].foes.some(
    ({ kind, moodSteps }) => kind === "huffkin" && moodSteps <= 1,
  )
/** Whether the last of the two that quarrel has just fallen. */
const isDuetOver = (run: Run): boolean =>
  run.events.some(
    (event) => event.type === "foeFell" && DUET.includes(event.kind),
  ) && !run.rooms[run.at].foes.some(({ kind }) => DUET.includes(kind))

/** Whether a boss comes down from the ceiling just now. */
const isFallingIn = ({ kind, attack, mood }: Foe) =>
  "fallsIn" in foes[kind] && attack === "" && mood === "idle"

/** Listens to runs. It is asked after each step, and only then. */
const createRunListener = () => {
  let seen: Seen | null = null
  let row = 0
  let sinceCoin = Infinity
  /** How often each thing that is counted was heard, in each room. */
  const heard = new Map<string, number>()
  /** Counts so many more, and tells how many there were before. */
  const countOn = (run: Run, what: string, more = 1): number => {
    const key = `${run.at} ${what}`
    const before = heard.get(key) ?? 0
    heard.set(key, before + more)
    return before
  }
  /** How often the bellows has pumped in a row. */
  let pumped = 0
  /** How far the hero has walked since it last came to stand. */
  let walked = 0
  /** A swing has begun that can be held back, and has not been let go. */
  let isHeldBack = false

  const swingOf = (run: Run, windupSteps: number): Cue => {
    const { windup, active, recovery, cuts } = run.stats
    const steps = windup + active + recovery - QUICK_SWING
    const heft = clamp(steps / (SLOW_SWING - QUICK_SWING))
    const windupSeconds = windupSteps / STEPS_PER_SECOND
    const side = sideIn(run, run.hero.x)
    const { weapon } = run
    return { type: "swing", side, heft, windupSeconds, cuts, weapon }
  }

  /** The swing that was held back, in the step in which it is let go. */
  const ofLetGo = (run: Run): Cue[] => {
    const { move, moveSteps } = run.hero
    if (move !== "swing") isHeldBack = false
    if (!isHeldBack || moveSteps < run.stats.windup) return []
    isHeldBack = false
    return [swingOf(run, 0)]
  }

  const ofFeet = (run: Run): Cue[] => {
    const { isGrounded, move, vx, tilt, x } = run.hero
    if (!isGrounded || move !== "free" || vx === 0) {
      walked = 0
      return []
    }
    const before = Math.floor(walked / STRIDE)
    walked += Math.abs(vx)
    const nth = Math.floor(walked / STRIDE)
    if (nth === before) return []
    const way = Math.sign(tilt * vx) as -1 | 0 | 1
    const on = groundOf(run)
    return [{ type: "step", side: sideIn(run, x), on, way, nth }]
  }

  const ofEvent = (event: GameEvent, run: Run, before: Seen): Cue => {
    const side = sideIn(run, event.x)
    const { heir } = run
    switch (event.type) {
      case "take":
        return { type: "take", side, weapon: run.weapon }
      case "swing":
        return swingOf(run, run.stats.windup)
      case "foeHit": {
        const foe = before.kinds.get(event.foe) ?? "biter"
        const byItself = run.events.some(
          (other) => other.type === "burst" && SENT.includes(other.shot),
        )
        const weapon = byItself ? null : run.weapon
        const { streak } = run.hero
        return {
          type: "foeHit",
          side,
          foe,
          damage: event.damage,
          weapon,
          streak,
          byThorns:
            !byItself && run.hero.move === "dash" && run.stats.dashDamage > 0,
        }
      }
      case "crack": {
        const { foes: here } = run.rooms[run.at]
        const cracks = Math.max(0, ...here.map((foe) => foe.cracks))
        return { type: "crack", side, cracks }
      }
      case "thud": {
        const hasLanded = run.rooms[run.at].foes.some(isFallingIn)
        if (hasLanded) return { type: "bossLanded", side }
        const isNear = ({ x, width }: Foe) =>
          Math.abs(x - event.x) < width / 2 + CELL
        const near = run.rooms[run.at].foes.filter(isNear)
        // Of two that stand there, it is the one that does something.
        const by =
          near.find((foe) => before.foes.get(foe)?.mood === "strike") ?? near[0]
        const attack = by?.attack ?? ""
        return { type: "thud", side, foe: by?.kind ?? null, attack }
      }
      case "land":
        return { type: "land", side, on: groundOf(run) }
      case "find": {
        const { find } = event
        const count = run.finds.tallies[find] ?? 0
        return { type: "find", side, find, does: "acts", count }
      }
      case "pump":
        if (isFirstPump(run)) pumped = 0
        pumped += 1
        return { type: "pump", side, nth: pumped - 1 }
      case "honk": {
        const { attack, aimY } = ladyOf(run) ?? { attack: "wake", aimY: 0 }
        const how = attack === "wake" ? "grand" : aimY > 0 ? "high" : "low"
        return { type: "honk", side, how }
      }
      case "seam":
        return { type: "seam", side, seams: ladyOf(run)?.cracks ?? 1 }
      case "burst": {
        const { shot: look } = event
        return { type: "shot", side, look, does: "bursts", count: 1, nth: 0 }
      }
      case "rustle": {
        const { length } = event
        return { type: "rustle", side, length, voices: [leafAt(event)] }
      }
      case "ring": {
        const hasWarded = run.rooms[run.at].foes.length > 1
        return { type: "ring", side, hasWarded }
      }
      case "clang":
        return { type: "clang", side, foe: guardAt(event, run) }
      case "furniture": {
        const { piece, what } = event
        const nth = countOn(run, `${piece} ${what}`)
        const throws = Math.abs(run.hero.vy)
        return { type: "furniture", side, piece, what, nth, throws }
      }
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
        return [{ type: "foeIdle", side, foe: kind, beat, isLaden, voices }]
      }
      if (mood === was?.mood && attack === was.attack) return []
      if (mood === "windup") {
        const pace = (foes[kind] as FoeKind).pace?.(foe) ?? 1
        return [{ type: "foeWindup", side, foe: kind, attack, pace, voices }]
      }
      if (mood === "strike") {
        return [{ type: "foeStrike", side, foe: kind, attack, voices }]
      }
      if (mood === "rest") {
        const hasRammed = !!was?.hitWall
        return [{ type: "foeRest", side, foe: kind, attack, hasRammed, voices }]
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

  /** Those that are new, and those that have waited for long enough. */
  const ofShots = (run: Run, { shots }: Seen): Cue[] => {
    const begun = run.shots.filter(
      (shot) => shots.get(shot) !== isWaiting(shot),
    )
    return [...new Set(begun.map(({ look }) => look))].flatMap((look) =>
      (["hangs", "flies"] as const).flatMap((does): Cue[] => {
        const alike = begun.filter(
          (shot) =>
            shot.look === look && isWaiting(shot) === (does === "hangs"),
        )
        const { length: count } = alike
        if (count === 0) return []
        const middle = alike.reduce((sum, { x }) => sum + x, 0) / count
        const nth = countOn(run, `${look} ${does}`, count)
        const side = sideIn(run, middle)
        return [{ type: "shot", side, look, does, count, nth }]
      }),
    )
  }

  const ofHops = (run: Run, { helpings }: Seen): Cue[] =>
    run.shots
      .filter((shot) => shot.helpings < (helpings.get(shot) ?? 0))
      .map(({ x, look, struck }) => {
        const nth = struck.length - 1
        const side = sideIn(run, x)
        return { type: "shot", side, look, does: "hops", count: 1, nth }
      })

  const ofWax = (run: Run, { shots }: Seen): Cue[] =>
    run.shots
      .filter((shot) => shot.look === "puddle" && !shots.has(shot))
      .map(({ x }) => ({ type: "wax", side: sideIn(run, x) }))

  const ofPieces = (run: Run, { pieces }: Seen): Cue[] =>
    run.rooms[run.at].pieces.flatMap((piece): Cue[] => {
      const bit = bitOf(piece)
      const was = pieces.get(piece)
      if (bit === null || !was || was === wordOf(piece)) return []
      const { kind, state } = piece
      const side = sideIn(run, piece.x)
      return [{ type: "furnitureGoes", side, piece: kind, state, bit }]
    })

  const ofFinds = (run: Run, { things, tallies }: Seen): Cue[] => {
    const cues: Cue[] = []
    for (const thing of run.finds.things) {
      const was = things.get(thing)
      const does =
        was === undefined ? "comes" : was === 0 && thing.reach > 0 && "opens"
      if (!does) continue
      const { find, x } = thing
      const side = sideIn(run, x)
      const count = run.finds.tallies[find] ?? 0
      cues.push({ type: "find", side, find, does, count })
    }
    for (const find of run.finds.has) {
      const count = run.finds.tallies[find] ?? 0
      const was = tallies[find] ?? 0
      if (count === was) continue
      const side = sideIn(run, run.hero.x)
      const isMore = count > was
      cues.push({ type: "findCounts", side, find, count, isMore })
    }
    return cues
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
        foe: lord.kind,
        falls: "fallsIn" in foes[lord.kind],
      })
    }
    return cues
  }

  return (run: Run): Cue[] => {
    const before = seen?.run === run ? seen : see(run)
    if (!seen || seen.run !== run) heard.clear()
    sinceCoin += 1
    const side = sideIn(run, run.hero.x)
    // First of all, as a foe that is broken off may begin something new.
    const cues = ofHushed(run, before)
    const torn = ofTorn(run)
    if (torn.length > 0) cues.push({ type: "hush", side: 0, voices: torn })
    for (const event of run.events) {
      if (event.type === "rustle" && torn.includes(leafAt(event))) continue
      if (event.type === "swing" && run.stats.chargeSteps > 0) {
        isHeldBack = true
        continue
      }
      cues.push(ofEvent(event, run, before))
    }
    if (isDuetOver(run)) cues.push({ type: "inTune", side: 0 })
    cues.push(...ofLetGo(run))
    if (run.hero.move === "plunge" && before.move !== "plunge") {
      cues.push({ type: "plunge", side })
    }
    if (run.ending === "fallen" && !before.ending) {
      cues.push({ type: "heroFell", side })
    }
    cues.push(
      ...ofFeet(run),
      ...ofFoes(run, before),
      ...ofPurses(run, before),
      ...ofShots(run, before),
      ...ofHops(run, before),
      ...ofWax(run, before),
      ...ofPieces(run, before),
      ...ofFinds(run, before),
      ...ofRoom(run, before),
    )
    seen = see(run)
    return cues
  }
}

const sumOf = (levels: Game["legacy"]["levels"]) =>
  Object.values(levels).reduce((sum, level) => sum + level, 0)

/** What the pages are like now, to see later what has changed. */
const lookAt = (screen: Screen, { levels }: Game["legacy"]) => ({
  name: screen.name,
  /** Whether the light has come to the window, or null without a light. */
  hasLight: screen.name === "summary" ? screen.hasLight : null,
  refusals: screen.name === "upgrades" ? screen.refusals : 0,
  hasWon: screen.name === "summary" && screen.run.ending === "won",
  levels: { ...levels },
  chosen: "chosen" in screen ? screen.chosen : null,
  isPaused: screen.name === "run" && screen.isPaused,
  bought: sumOf(levels),
})

/** Who makes the sound of the light that flies. */
const LIGHT: readonly Maker[] = ["light"]

/** Listens to a game. It is asked after each step, and only then. */
export const createListener = (first: Game) => {
  const listenToRun = createRunListener()
  let before = lookAt(first.screen, first.legacy)

  const ofPages = (now: typeof before): Cue[] => {
    const side = 0
    if (now.name !== before.name) {
      if (now.name === "run") return [{ type: "setOut", side }]
      const hush: Cue = { type: "hush", side, voices: "all" }
      const turned: Cue = { type: "turnedPage", side }
      if (before.name === "title") return [{ type: "begun", side }]
      if (before.name !== "run") return [turned]
      const light: Cue = { type: "lightLeft", side, voices: LIGHT }
      return now.hasLight === false ? [hush, turned, light] : [hush, turned]
    }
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
    if (now.bought > before.bought) {
      const isFull = (Object.keys(upgrades) as UpgradeName[]).some(
        (name) =>
          now.levels[name] !== before.levels[name] &&
          now.levels[name] === upgrades[name].levels,
      )
      return [{ type: "bought", level: now.bought, side, isFull }]
    }
    return now.refusals > before.refusals ? [{ type: "tooDear", side }] : []
  }

  return ({ screen, legacy }: Game): Cue[] => {
    const now = lookAt(screen, legacy)
    const cues = ofPages(now)
    before = now
    // While it is paused, the events of its last step are still there.
    if (screen.name !== "run" || screen.isPaused) return cues
    return [...cues, ...listenToRun(screen.run)]
  }
}
