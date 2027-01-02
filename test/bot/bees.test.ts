import { expect, it } from "vitest"
import { statsOf } from "@/src/sim/heirs"
import { CELL } from "@/src/sim/grid"
import { NO_INPUT } from "@/src/sim/input"
import { startRun, stepRun } from "@/src/sim/run"
import { createFoe } from "@/src/sim/stepFoes"
import { mindOf, swarmIn } from "./mind"

const heir = { name: "Wren", hero: "beekeeper", quirk: "storyteller" } as const

/** What a stroke is worth in her thoughts, with a foe right over her. */
const worthOfStroke = (up: boolean) => {
  const run = startRun({ random: 5, heir, stats: statsOf(heir, {}), color: 0 })
  // Her bees come out of the hive.
  stepRun(run, NO_INPUT)
  const { hero } = run
  const over = createFoe(
    "biter",
    1,
    hero.x + 4,
    hero.y - hero.height - 2 * CELL,
  )
  const swarm = swarmIn(run, mindOf(run, hero))
  hero.held = { ...NO_INPUT, up }
  hero.swings += 1
  return swarm?.step([over])
}

it("knows that the beekeeper has to point up at who hangs over her", () => {
  expect(worthOfStroke(true)).toBeGreaterThan(0)
  expect(worthOfStroke(false)).toBeLessThan(0)
})
