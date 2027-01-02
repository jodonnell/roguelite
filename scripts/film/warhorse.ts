import { type Input, NO_INPUT } from "@/src/sim/input"
import type { HeroName } from "@/src/sim/heroes"
import type { RoomName } from "@/src/sim/rooms"
import { CELL } from "@/src/sim/grid"
import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { gameWith } from "../sheets/hands"
import { alone, inRoom, put, type Scene } from "./stage"

/** A bot fights a lord as some hero, and gets up again after each hit. */
export const against =
  (
    hero: HeroName,
    boss: RoomName,
    part: number,
    { spent = 3500, seed = 1000, skips = 300, steps = 900 } = {},
  ) =>
  (): Scene => {
    const heir = { name: "Wren", hero, quirk: "storyteller" } as const
    const levels = outfitFor(spent, seed)
    const stats = statsOf(heir, levels, { worn: {} })
    const run = startRun({
      color: 0,
      random: seed,
      heir,
      levels,
      stats,
      part,
      last: part,
      lord: boss,
    })
    const [{ door }] = run.castle.rooms[run.castle.boss].exits
    enterRoom(run, run.castle.boss, door)
    const bot = createBot(run, LEVELS.decent, { random: seed + 7 })
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      step(buttons) {
        run.hero.health = run.stats.health
        stepRun(run, { ...buttons, ...bot.input() })
      },
      skips,
      steps,
    }
  }

type Beat = readonly [from: number, steps: number, ...keys: (keyof Input)[]]
const pressing = (beats: readonly Beat[], at: number) =>
  Object.fromEntries(
    beats
      .filter(([from, steps]) => at >= from && at < from + steps)
      .flatMap(([, , ...keys]) => keys.map((key) => [key, true])),
  )

/** All that it does, one after the other, in an empty hall with two who take it. */
const moves =
  (beats: readonly Beat[], steps: number, foes: number[] = [], skips = 0) =>
  (): Scene =>
    inRoom({
      room: "bellChamber",
      floor: 15,
      hero: "warhorse",
      column: 4,
      steps,
      skips,
      stage(run: Run) {
        alone(run)
        run.heir = { ...run.heir, quirk: "storyteller" }
        for (const column of foes) {
          const away = column - 4
          const foe = put(run, "candleback", { away, health: 900 })
          Object.assign(foe, { stunSteps: 1e6, facing: -1 })
        }
      },
      press: (at) => ({ ...NO_INPUT, ...pressing(beats, at) }),
    })

const KICK: readonly Beat[] = [[8, 1, "attack"]]
const UP: readonly Beat[] = [[8, 2, "up", "attack"]]
const IN_AIR: readonly Beat[] = [
  [4, 14, "jump"],
  [14, 1, "attack"],
]
const PLUNGE: readonly Beat[] = [
  [4, 20, "jump", "right"],
  [26, 2, "down", "attack"],
]
const LEAP: readonly Beat[] = [[4, 40, "jump", "right"]]
const CHARGE: readonly Beat[] = [
  [4, 1, "spell"],
  [5, 40, "right"],
]
const STAMP: readonly Beat[] = [
  [4, 1, "spell"],
  [5, 24, "right"],
  [32, 1, "spell"],
]
const JOUST: readonly Beat[] = [
  [4, 1, "spell"],
  [5, 50, "right"],
  [24, 1, "attack"],
]
/** Its blows, each at one foe who stands where that blow wants it, so many pixels off. */
const blowFilms = Object.fromEntries(
  (
    [
      ["kick", KICK, 100],
      ["up", UP, 40, 190],
      ["in-air", IN_AIR, 110],
      ["plunge", PLUNGE, 150],
      ["leap", LEAP, 150],
      ["charge", CHARGE, 420],
      ["stamp", STAMP, 330],
      ["joust", JOUST, 430],
    ] as const
  ).map(([name, beats, away, high = 0]) => [
    `horse-blow-${name}`,
    () =>
      inRoom({
        room: "bellChamber",
        floor: 15,
        hero: "warhorse",
        column: 8,
        steps: 75,
        stage(run: Run) {
          alone(run)
          run.heir = { ...run.heir, quirk: "storyteller" }
          const foe = put(run, "candleback", { away: away / CELL, health: 900 })
          const y = foe.y - high
          Object.assign(foe, { y, wasY: y, stunSteps: 1e6, facing: -1 })
        },
        press: (at) => pressing(beats, at),
      }),
  ]),
)

/** The war horse: how it moves, and how it fights the lords. */
export const warhorseFilms: Readonly<Record<string, () => Scene>> = {
  "horse-moves": moves(
    [
      [20, 96, "right"],
      [112, 1, "dash"],
      [118, 62, "left"],
      [230, 1, "attack"],
      [300, 1, "spell"],
    ],
    380,
    [25],
  ),
  "horse-gallops": moves([[0, 200, "right"]], 24, [], 50),
  "horse-turns": moves(
    [
      [0, 66, "right"],
      [64, 1, "dash"],
      [66, 80, "left"],
      [88, 24, "jump"],
      [126, 1, "attack"],
    ],
    90,
    [],
    58,
  ),
  ...blowFilms,
  "horse-pair": against("warhorse", "organLoft", 1),
  "horse-crab": against("warhorse", "bellChamber", 0),
  /** One lord of each part, for a few seconds. */
  "horse-lord-2": against("warhorse", "wakingRoom", 1, { steps: 420 }),
  "horse-lord-3": against("warhorse", "topDrawer", 2, { steps: 420 }),
  "horse-lord-4": against("warhorse", "longRoofs", 3, { steps: 420 }),
  "horse-lord-5": against("warhorse", "recordHall", 4, { steps: 420 }),
}
