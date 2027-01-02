import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { hurtHero } from "@/src/sim/hurt"
import type { FoeName } from "@/src/sim/foes"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { gameWith } from "../sheets/hands"
import { alone, inRoom, put, type Scene } from "./stage"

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
  (
    beats: readonly Beat[],
    steps: number,
    foes: number[] = [],
    kind: FoeName = "candleback",
    column = 4,
  ) =>
  (): Scene =>
    inRoom({
      room: "bellChamber",
      floor: 15,
      hero: "beekeeper",
      column,
      steps,
      stage(run: Run) {
        alone(run)
        run.heir = { ...run.heir, quirk: "storyteller" }
        for (const at of foes) {
          const foe = put(run, kind, { away: at - column, health: 900 })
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
  /** Each stroke that she has at one who takes it: ahead, up, from the air, down and the call. */
  "bees-strokes": moves(
    [
      [20, 2, "attack"],
      [50, 2, "attack"],
      [64, 2, "attack"],
      [78, 2, "attack"],
      [120, 2, "spell"],
      [190, 12, "jump"],
      [198, 2, "attack"],
      [250, 14, "jump"],
      [266, 2, "attack", "down"],
      [320, 2, "attack", "up"],
      [360, 30, "dash"],
      [374, 2, "attack", "down"],
    ],
    420,
    [13.6],
    "candleback",
    12,
  ),
  /** All on one that is too heavy to throw, and then the call. */
  "bees-call": moves(
    [
      [10, 74, "attack"],
      [100, 2, "spell"],
    ],
    160,
    [14.2],
    "pewter",
    12,
  ),
  /** Honey first, then three stay at home, and who strikes at her has them all. */
  "bees-answer": () =>
    inRoom({
      room: "bellChamber",
      floor: 15,
      hero: "beekeeper",
      column: 10,
      steps: 130,
      stage(run: Run) {
        alone(run)
        run.heir = { ...run.heir, quirk: "storyteller" }
        const foe = put(run, "candleback", { away: 3, health: 900 })
        Object.assign(foe, { stunSteps: 1e6, facing: -1 })
      },
      press(at, run) {
        const [foe] = run.rooms[run.at].foes
        if (at === 64 && foe) hurtHero(run, 9, foe.x, { foe })
        return { ...NO_INPUT, ...pressing([[16, 2, "attack"]], at) }
      },
    }),
  "bees-pair": against("organLoft", 1),
  "bees-dowager": against("dryingLoft", 2),
  "bees-crab": against("bellChamber", 0),
}
