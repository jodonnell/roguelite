import { type Input, NO_INPUT } from "@/src/sim/input"
import type { HeroName } from "@/src/sim/heroes"
import type { RoomName } from "@/src/sim/rooms"
import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/ringers"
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
    const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
    const levels = outfitFor(spent, seed)
    const stats = statsOf(ringer, levels, { worn: {} })
    const run = startRun({
      color: 0,
      random: seed,
      ringer,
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
        run.ringer = { ...run.ringer, quirk: "storyteller" }
        for (const column of foes) {
          const away = column - 4
          const foe = put(run, "candleback", { away, health: 900 })
          Object.assign(foe, { stunSteps: 1e6, facing: -1 })
        }
      },
      press: (at) => ({ ...NO_INPUT, ...pressing(beats, at) }),
    })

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
  "horse-pair": against("warhorse", "organLoft", 1),
  "horse-crab": against("warhorse", "bellChamber", 0),
}
