import { expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import { himIn } from "@/src/sim/foes/hundredwightHeft"
import { createBot, LEVELS } from "@/test/bot/bot"
import { HANDS } from "@/test/tester/hands"
import { atHim } from "./weighing"

const NAMES = Object.keys(heroes) as HeroName[]
/** These win in their first fights, and the others somewhat later. */
const BEGINS_AT: Partial<Record<HeroName, number>> = {
  angler: 12,
  doorward: 2,
  foxglove: 13,
  magpie: 9,
  warhorse: 3,
}
const TRIES = 4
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
      const seeds = Array.from(
        { length: TRIES },
        (_, i) => (BEGINS_AT[hero] ?? 1) + i,
      )
      expect(seeds.some((seed) => fight(hero, seed))).toBe(true)
    },
  )

  it.each(names)("a %s that only mashes doesn't", (hero) => {
    for (let seed = 1; seed <= 4; seed += 1) {
      const run = atHim(hero, seed)
      const mash = HANDS.mashing({ random: seedRandom(seed) })
      while (!run.ending && run.step < LONGEST) stepRun(run, mash(run))
      expect(run.ending).not.toBe("won")
      expect(himIn(run)?.health ?? 0).toBeGreaterThan(0)
    }
  })
}
