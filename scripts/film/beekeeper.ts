import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import { type Input, NO_INPUT } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { gameWith } from "../sheets/hands"
import { alone, inRoom, put, type Scene } from "./scenes"

/** A bot fights a lord as her, and gets up again after each hit. */
const against =
  (
    boss: RoomName,
    part: number,
    { spent = 3500, seed = 1000, skips = 300, steps = 900 } = {},
  ) =>
  (): Scene => {
    const heir = {
      name: "Wren",
      hero: "beekeeper",
      quirk: "storyteller",
    } as const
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

/** All that she does, one after the other, in a hall with some who take it. */
const moves =
  (beats: readonly Beat[], steps: number, foes: number[] = []) =>
  (): Scene =>
    inRoom({
      room: "bellChamber",
      floor: 15,
      hero: "beekeeper",
      column: 4,
      steps,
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

/** The beekeeper: how she moves, and how she fights the lords. */
export const beekeeperFilms: Readonly<Record<string, () => Scene>> = {
  "bees-moves": moves(
    [
      [30, 50, "right"],
      [110, 2, "attack"],
      [130, 2, "attack", "up"],
      [150, 2, "attack"],
      [200, 50, "spell"],
      [290, 40, "left"],
      [330, 30, "dash"],
      [400, 20, "jump", "right"],
    ],
    460,
    [13],
  ),
  "bees-pair": against("organLoft", 1),
  "bees-crab": against("bellChamber", 0),
}
