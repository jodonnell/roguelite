import { expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "@/test/bot/bot"
import { HANDS } from "@/test/tester/hands"
import { atHim } from "./weighing"

const NAMES = Object.keys(heroes) as HeroName[]
/** Nearly every fight is won, so that it hardly ever takes a second. */
const SEEDS = [1, 2, 3, 4]
const LONGEST = 120 * STEPS_PER_SECOND

const fight = (hero: HeroName, seed: number) => {
  const run = atHim(hero, seed)
  const bot = createBot(run, LEVELS.expert, { random: seedRandom(seed) })
  while (!run.ending && run.step < LONGEST) stepRun(run, bot.input())
  return run.ending === "won"
}

/** Each file plays the heroes of its half, so that no machine has to play them all. */
export const testHeroes = (half: 0 | 1) => {
  const names = NAMES.filter((_, i) => i % 2 === half)
  it.each(names)(
    "a %s without any upgrade can beat the Hundredwight",
    (hero) => {
      expect(SEEDS.some((seed) => fight(hero, seed))).toBe(true)
    },
  )

  // One fight in twenty or so goes to luck, whoever it is.
  it.each(names)("a %s that only mashes hardly ever does", (hero) => {
    const won = SEEDS.filter((seed) => {
      const run = atHim(hero, seed)
      const mash = HANDS.mashing({ random: seedRandom(seed) })
      while (!run.ending && run.step < LONGEST) stepRun(run, mash(run))
      return run.ending === "won"
    })
    expect(won.length).toBeLessThanOrEqual(1)
  })
}
