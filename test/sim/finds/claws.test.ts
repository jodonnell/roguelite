import { expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { play } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

/** A tired tollcrab, with only a claw of it near the hero. */
const besideClaw = (find: FindName, gap: number) => {
  const run: Run = fieldWith([find])
  const foe = putFoe(run, 0, { kind: "tollcrab" })
  foe.mood = "rest"
  foe.attack = "scuttle"
  foe.moodSteps = 100
  foe.safeSteps = 0
  foe.y = run.hero.y
  const [, claw] = boxesOf(foe)
  // It looks to the left, and stretches a claw out that way.
  run.hero.x = claw.left - gap
  return { run, foe }
}

it("hits claws as well as bodies", () => {
  const kettle = besideClaw("quarrelsomeKettle", 60)
  play(kettle.run, { dash: true, left: true }, 1)
  play(kettle.run, {}, 60)
  expect(lossOf(kettle.foe)).toBeGreaterThan(0)

  const dragon = besideClaw("dragonsLeftovers", 260)
  dragon.run.finds.tallies.dragonsLeftovers = 1
  dragon.run.hero.facing = 1
  play(dragon.run, { attack: true }, 1)
  play(dragon.run, {}, 30)
  expect(lossOf(dragon.foe)).toBeGreaterThan(0)
})
