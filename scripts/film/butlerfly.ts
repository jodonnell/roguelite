import { enterRoom } from "@/src/sim/doors"
import { type HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/ringers"
import { partOfLord } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** What a family has spent when it gets there. */
const SPENT = 2000

/** A bot has dinner. It gets up again, so that all of it is seen. */
const dinner = (
  hero: HeroName,
  { skips = 0, left = Infinity, steps = 900, seed = 1000 },
) => {
  const ringer = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(SPENT, seed)
  const part = partOfLord("longTable")
  const stats = statsOf(ringer, levels, { worn: {} })
  const run = startRun({
    color: 0,
    random: seed,
    ringer,
    levels,
    stats,
    part,
    last: part,
    lord: "longTable",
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

/** The Butlerfly, from when somebody comes to dinner until he sits down himself. */
export const butlerflyFilms: Readonly<Record<string, () => Scene>> = {
  "butlerfly-meets": () => dinner("bellguard", {}),
  "butlerfly-above": () => dinner("foxglove", { skips: 1 }),
  "butlerfly-dessert": () => dinner("grandmother", { skips: 2, steps: 1260 }),
  "butlerfly-ends": () =>
    dinner("grandmother", { skips: 2, left: 50, steps: 460 }),
}
