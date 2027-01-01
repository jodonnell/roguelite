import { expect, it } from "vitest"
import { createOldFamily } from "@/test/sim/family"
import { troublesAfter } from "./after"
import { watchBars } from "./bars"
import { HANDS } from "./hands"
import { createMishaps } from "./mishaps"
import { watchAll } from "./onwards"
import { begin } from "./tryRun"

/*
 * Runs in which all that is rare happens soon, and some of it at once: the hunter in a
 * siege, a basket as a lord falls. SOAK=300 FROM=1000 plays so many others.
 */
const SEEDS = Number(process.env.SOAK ?? 9)
const FROM = Number(process.env.FROM ?? 0)
const STEPS = 2500
/** Some of them live longer than they would, as more happens to them. */
const LEAST_HEALTH = 800

const plays = ["random", "mashing", "wandering"] as const

it.each(Array.from({ length: SEEDS }, (_, i) => FROM + i))(
  "nothing breaks if much happens at once: %i",
  (seed) => {
    const hands = plays[seed % plays.length]
    const { keeper, start, step, goOn } = begin({ seed, hands })
    let run = start()
    run.stats.health = Math.max(run.stats.health, LEAST_HEALTH)
    run.hero.health = run.stats.health
    let play = HANDS[hands](keeper)
    const all = watchAll(run)
    const bars = watchBars()
    const mishaps = createMishaps({ random: seed + 1 })
    for (let i = 0; i < STEPS && run.endingSteps < 260; i += 1) {
      if (mishaps.step(run)) all.look()
      step(run, play(run))
      all.look()
      bars.look(run)
      const next = goOn(run)
      if (next === run) continue
      all.goOn(next)
      run = next
      play = HANDS[hands](keeper)
    }
    const troubles = [
      ...all.troubles(),
      ...bars.troubles(),
      ...troublesAfter(createOldFamily(seed), run),
    ]
    expect(troubles, mishaps.told.slice(-5).join(", ")).toEqual([])
  },
)
