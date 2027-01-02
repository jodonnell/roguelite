import { isHome } from "@/src/sim/legacy"
import type { Game, Screen } from "@/src/session/game"
import { arrivalsOf, type Beat, beatAt, type Tale } from "@/src/session/belfry"
import { isRecord } from "@/src/session/record"
import { tollsBy } from "@/src/session/opening"
import type { GameEvent } from "@/src/sim/events"
import type { FoeName } from "@/src/sim/foes"
import type { EndingPart } from "@/src/sim/endings"
import { pieceNames } from "@/src/sim/gear"
import type { HeroName } from "@/src/sim/heroes"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Maker } from "./voices"
import { createRunListener } from "./runCues"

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
  | "land"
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
    /** A foot of the hero comes down as it runs, on the ground of this part. */
    | { type: "footstep"; hero: HeroName; isLeft: boolean; part: number }
    /** `fall` is how hard: 0 for a hop, and 1 for as fast as it can fall. */
    | { type: "land"; hero: HeroName; fall: number; part: number }
    /** What found weapons do beside that. */
    | { type: "charged" | "toll" | "catch" | "scoop" | "serve" }
    | { type: "plunge" }
    /** The hero wants to go down through a floor that is solid, and jumps. */
    | { type: "noWayDown" }
    /** `streak` is how many hits went before it, if the weapon counts them. */
    | (Armed & {
        type: "foeHit"
        foe: FoeName
        damage: number
        /** How heavy the blow is for this hero: 0 for a peck, and 1 for the largest. */
        heft: number
        isCrit?: true
        /** It did little: a lord was not open to it. */
        isDull?: true
        /** The foe goes on as if nothing had been. */
        isBorne?: true
        /** How near blows in a row have brought it to a fall, from 0 to 1. */
        ring?: number
        streak: number
        /** Whose own weapon it was, or null if something else has hit. */
        hero: HeroName | null
      })
    /**
     * The blow of this step is a large one, or the last of a room, or it was struck on a
     * lord that lies open. It comes before the blow itself. See `src/session/blows.ts`.
     */
    | { type: "heavyBlow"; what: "large" | "last" | "gong" }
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
    /** A lord lies open from now on. */
    | { type: "opens"; foe: FoeName }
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
    /** Something that was thrown, or hung there, begins to come down. */
    | { type: "whistle" }
    /** The hunter is a room or two away: from 0, as far as it is heard, to 1. */
    | { type: "hunterNears"; near: number }
    /** A foot of the lucky one comes down: 1 is a large one. */
    | { type: "luckyFoot"; heft: number; drops: boolean }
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
    /** A blueprint has become something to wear, of this tier. */
    | { type: "pieceMade"; tier: number }
    | { type: "tooDear" }
    /** A part of the end of the story is told. */
    | { type: "told"; part: EndingPart }
    /** The end of it all goes on to this, or so many of the family have their light. */
    | { type: "belfry"; what: Beat["what"] | "pane"; lit: number }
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

const sumOf = (levels: Game["legacy"]["levels"]) =>
  Object.values(levels).reduce((sum, level) => sum + level, 0)

/** How much the family has had made, to wear and to fight with. */
const madeOf = ({ gear, arms }: Game["legacy"]) =>
  Object.values(gear.has).reduce((sum, tier) => sum + tier + 1, 0) +
  arms.has.length

/** How far the end has come, which goes on by itself and with each press. */
const inBelfry = (tale: Tale, steps: number) => ({
  steps,
  what: beatAt(tale, steps).what,
  from: beatAt(tale, steps).from,
  lit: [...arrivalsOf(tale).values()].filter((at) => at <= steps).length,
})

/** What the pages are like now, to see later what has changed. */
const lookAt = (screen: Screen, legacy: Game["legacy"]) => ({
  lit: legacy.lit.length,
  name: screen.name,
  part: screen.name === "ending" ? screen.part : null,
  belfry: screen.name === "belfry" ? inBelfry(screen.tale, screen.steps) : null,
  /** Whether the light has come to the window, or null without a light. */
  hasLight: screen.name === "summary" ? screen.hasLight : null,
  refusals: "refusals" in screen ? screen.refusals : 0,
  hasWon: screen.name === "summary" && screen.run.ending === "won",
  /** The blueprints that an heir has brought home. */
  home:
    screen.name === "summary" && isHome(screen.run)
      ? screen.run.gear.prints
      : [],
  levels: { ...legacy.levels },
  chosen: "chosen" in screen ? screen.chosen : null,
  isPaused: screen.name === "run" && screen.isPaused,
  bought: sumOf(legacy.levels) + madeOf(legacy),
  pieces: { ...legacy.gear.has },
  /** What is put on or taken off, and taken up or laid down. */
  outfit: [legacy.gear.outfit, legacy.arms.held]
    .flatMap((all) => Object.values(all))
    .join(),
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

const ofBelfry = (
  now: ReturnType<typeof inBelfry>,
  was: ReturnType<typeof inBelfry>,
): Cue[] => {
  const side = 0
  const { what, lit } = now
  const isHurried = now.steps > was.steps + 1
  return [
    ...(isHurried ? [{ type: "hush", side, voices: "all" } as const] : []),
    ...(lit > was.lit
      ? [{ type: "belfry", what: "pane", lit, side } as const]
      : []),
    ...(now.from > was.from
      ? [{ type: "belfry", what, lit, side } as const]
      : []),
  ]
}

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
      if (now.belfry) {
        const { what, lit } = now.belfry
        return [hush, { type: "belfry", what, lit, side }]
      }
      if (before.name !== "run") return [turned]
      // What came home is heard being unrolled, and the finest of it at that.
      const tier = Math.max(...now.home.map((print) => print.tier))
      const [print] = now.home.filter((one) => one.tier === tier)
      if (print)
        return [
          hush,
          turned,
          { type: "printTaken", side, x: 0, y: 0, ...print },
        ]
      const light: Cue = { type: "lightLeft", side, voices: LIGHT }
      return now.hasLight === false ? [hush, turned, light] : [hush, turned]
    }
    if (now.belfry && before.belfry) {
      return ofBelfry(now.belfry, before.belfry)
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
    // The page may go on to another feather by itself, once one is bought.
    const made = pieceNames.find(
      (name) => now.pieces[name] !== before.pieces[name],
    )
    if (made) return [{ type: "pieceMade", side, tier: now.pieces[made] ?? 0 }]
    if (now.bought > before.bought) {
      const isFull = (Object.keys(upgrades) as UpgradeName[]).some(
        (name) =>
          now.levels[name] !== before.levels[name] &&
          now.levels[name] === upgrades[name].levels,
      )
      return [{ type: "bought", level: now.bought, side, isFull }]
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
    if (now.outfit !== before.outfit) {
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
