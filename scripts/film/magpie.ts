import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import { partOfLord, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { enterBoss } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/*
 * The magpie against a lord, as a bot plays her, from some steps after she came in on:
 * for `npm run film magpie-`. She gets up again after each hit, as in `npm run judge`.
 */

type Fight = Readonly<{
  seed?: number
  spent: number
  skips?: number
  steps?: number
}>

const against =
  (
    lord: RoomName,
    { seed = 1000, spent, skips = 200, steps = 900 }: Fight,
  ): (() => Scene) =>
  () => {
    const heir = {
      name: "Wren",
      hero: "magpie",
      quirk: "storyteller",
    } as const
    const levels = outfitFor(spent, seed)
    const at = partOfLord(lord)
    const part = at < 0 ? parts.length - 1 : at
    const run = startRun({
      color: 0,
      random: seed,
      heir,
      levels,
      stats: statsOf(heir, levels, { worn: {} }),
      part,
      last: part,
      lord: at < 0 ? undefined : lord,
    })
    const { boss, rooms } = run.castle
    if (at < 0) enterBoss(run, lord)
    else enterRoom(run, boss, rooms[boss].exits[0].door)
    const keeper = { random: seedRandom(seed + 7) }
    const bot = createBot(run, LEVELS.decent, keeper)
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      step(buttons) {
        run.hero.health = run.stats.health
        stepRun(run, run.ending ? buttons : { ...buttons, ...bot.input() })
      },
      skips,
      steps,
    }
  }

export const filmsOfMagpie: Record<string, () => Scene> = {
  "magpie-crab": against("bellChamber", { spent: 2000 }),
  "magpie-duet": against("organLoft", { spent: 3500 }),
  "magpie-goose": against("dryingLoft", { spent: 5000 }),
  "magpie-nobody": against("underTheBed", { spent: 12_000 }),
}
