import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { statsOf } from "@/src/sim/heirs"
import { enterRoom } from "@/src/sim/doors"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { alone, gameOf, inRoom, put, type Scene } from "./stage"

/* The witch with her garden: what only she can do, and what her own finds make of it. */

type Beat = readonly [from: number, to: number, ...keys: (keyof Input)[]]
type Who = readonly [kind: FoeName, away: number, isStill?: "still"]

const witch = (
  finds: readonly FindName[],
  who: readonly Who[],
  beats: readonly Beat[],
  steps: number,
): Scene =>
  inRoom({
    hero: "foxglove",
    steps,
    stage(run: Run) {
      alone(run)
      for (const find of finds) giveFind(run, find)
      for (const [kind, away, isStill] of who) {
        const foe = put(run, kind, { away, health: 150 })
        foe.stunSteps = isStill ? 1e6 : 0
      }
    },
    press: (at) =>
      Object.fromEntries(
        beats
          .filter(([from, to]) => at >= from && at < to)
          .flatMap(([, , ...keys]) => keys.map((key) => [key, true])),
      ),
  })

const taps = (from: number, count: number, apart = 24): Beat[] =>
  Array.from({ length: count }, (_, i): Beat => [
    from + i * apart,
    from + i * apart + 2,
    "attack",
  ])

/** The bot plays her against the lord of a part. Her wounds are healed, for the film. */
const atLord = (part: number, skips: number) => (): Scene => {
  const heir = { name: "Wren", hero: "foxglove", quirk: "goodNapper" } as const
  const stats = statsOf(heir, {})
  const levels = {}
  const begin = { color: 0, random: 11, heir, stats, levels, part, last: part }
  const run = startRun(begin)
  enterRoom(
    run,
    run.castle.boss,
    run.castle.rooms[run.castle.boss].exits[0].door,
  )
  const bot = createBot(run, LEVELS.expert, { random: 5 })
  return {
    game: gameOf(run),
    step(buttons) {
      run.hero.health = run.stats.health
      stepRun(run, { ...buttons, ...bot.input() })
    },
    skips,
    steps: 900,
  }
}

export const witchScenes = {
  "witch-lord-1": atLord(0, 200),
  "witch-lord-2": atLord(1, 200),
  "witch-lord-3": atLord(2, 200),
  "witch-lord-4": atLord(3, 200),
  "witch-lord-5": atLord(4, 200),
  /** Somebody is after her, and finds an open hand where she stood. */
  "witch-bait": () =>
    witch(
      [],
      [["biter", 9]],
      [
        [6, 8, "left"],
        [10, 12, "spell"],
        [48, 50, "right"],
        [96, 125, "left", "spell"],
        [150, 152, "right"],
        [154, 196, "attack"],
      ],
      250,
    ),
  /** A lord is too heavy to be held, so the hand that she leaves there slaps him. */
  "witch-slap": () =>
    inRoom({
      hero: "foxglove",
      steps: 220,
      stage(run) {
        alone(run)
        const lord = put(run, "tollcrab", { away: 9, health: 1440 })
        Object.assign(lord, { y: run.hero.y, stunSteps: 46, moodSteps: 0 })
        Object.assign(lord, { mood: "windup", attack: "scuttle", facing: -1 })
      },
      press: (at) => ({
        left: (at >= 2 && at < 14) || (at >= 74 && at < 88),
        right: at >= 114 && at < 170,
        jump: at >= 116 && at < 140,
        spell: (at >= 16 && at < 18) || (at >= 74 && at < 92),
      }),
    }),
  /** Light fades as it flies, and a flower lights it anew. */
  "witch-light": () =>
    witch(
      [],
      [["sloshpot", 10, "still"]],
      [
        ...taps(8, 2, 34),
        [80, 82, "spell"],
        ...taps(130, 3),
        [215, 258, "attack"],
      ],
      310,
    ),
  /** Where each of them falls a flower grows, and her next light goes through it. */
  "witch-sow": () =>
    inRoom({
      hero: "foxglove",
      steps: 260,
      stage(run) {
        alone(run)
        for (const [kind, away, health] of [
          ["sloshpot", 7, 20],
          ["candleback", 13, 150],
          ["biter", 15, 150],
        ] as const) {
          put(run, kind, { away, health }).stunSteps = 1e6
        }
      },
      press: (at) => ({
        attack:
          (at >= 8 && at < 10) ||
          (at >= 32 && at < 34) ||
          (at >= 80 && at < 82) ||
          (at >= 130 && at < 176),
      }),
    }),
  "witch-boots": () =>
    witch(
      ["bouquetBoots"],
      [
        ["sloshpot", 10, "still"],
        ["candleback", -9, "still"],
      ],
      [
        [8, 10, "spell"],
        [40, 42, "left"],
        [44, 46, "spell"],
        [70, 72, "right"],
        ...taps(200, 3),
      ],
      290,
    ),
  "witch-baton": () =>
    witch(
      ["conductorsBaton"],
      [["sloshpot", 11, "still"]],
      [
        [6, 8, "spell"],
        [40, 42, "spell", "up"],
        [44, 46, "left"],
        [48, 50, "spell"],
        [76, 78, "right"],
        ...taps(100, 3),
        [180, 226, "attack"],
      ],
      280,
    ),
  /** The last foe falls, and her flowers wave at her. */
  "witch-won": () =>
    witch(
      [],
      [["sloshpot", 7, "still"]],
      [
        [4, 6, "spell"],
        [30, 32, "left"],
        [34, 36, "spell"],
        [60, 62, "right"],
        [64, 110, "attack"],
        [130, 180, "attack"],
      ],
      300,
    ),
  "witch-cling": () =>
    witch(
      ["clingingSeed"],
      [
        ["biter", 5],
        ["candleback", 10, "still"],
      ],
      [
        [6, 8, "spell"],
        ...taps(44, 2),
        [100, 102, "spell"],
        [130, 170, "spell"],
      ],
      260,
    ),
}
