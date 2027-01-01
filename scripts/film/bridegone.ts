import { enterRoom } from "@/src/sim/doors"
import { type HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import { partOfLord } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** What a family has spent when it gets there. */
const SPENT = 7000

/** A bot goes after him over the roofs. It gets up again, so that all of it is seen. */
const chase = (
  hero: HeroName,
  { skips = 0, left = Infinity, steps = 900, seed = 1000 },
) => {
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(SPENT, seed)
  const part = partOfLord("longRoofs")
  const stats = statsOf(heir, levels, { worn: {} })
  const run = startRun({
    color: 0,
    random: seed,
    heir,
    levels,
    stats,
    part,
    last: part,
    lord: "longRoofs",
  })
  const { boss, rooms } = run.castle
  enterRoom(run, boss, rooms[boss].exits[0].door)
  const bot = createBot(run, LEVELS.decent, { random: seedRandom(seed + 7) })
  const step = () => {
    stepRun(run, bot.input())
    if (!run.ending) run.hero.health = run.stats.health
  }
  const { foes } = run.rooms[boss]
  const isPast = () => foes[0].cracks >= skips && foes[0].health <= left
  for (let i = 0; skips > 0 && !isPast() && i < 9000; i += 1) step()
  const game = gameWith({ name: "run", run, isPaused: false, bought: [] })
  return { game, steps, step }
}

/** The Bridegone, from when he sees somebody until he stops. */
export const bridegoneFilms: Readonly<Record<string, () => Scene>> = {
  "bridegone-meets": () => chase("bellguard", {}),
  "bridegone-washing": () => chase("bellguard", { skips: 1 }),
  "bridegone-pots": () => chase("magpie", { skips: 2 }),
  "bridegone-gable": () => chase("bellguard", { skips: 3, steps: 1100 }),
  "bridegone-ends": () =>
    chase("bellguard", { skips: 3, left: 12, steps: 560 }),
  "bridegone-miller": () => chase("miller", { seed: 8919 }),
}
