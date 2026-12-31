import { expect, it } from "vitest"
import { beatenIn, timesBeaten } from "@/src/sim/again"
import { createLegacy, endRun, leftOf } from "@/src/sim/legacy"
import { newRun } from "./play"

it("knows which lords have fallen in a run", () => {
  const run = newRun({ part: 1, last: 4 })
  Object.assign(run, { from: 1, part: 3 })
  expect(beatenIn(run)).toEqual(["organLoft", "dryingLoft"])
  run.ending = "won"
  expect(beatenIn(run)).toEqual(["organLoft", "dryingLoft", "weighHouse"])
})

it("hands down how often each lord was beaten", () => {
  const legacy = createLegacy(1)
  for (let i = 0; i < 2; i += 1) {
    const run = newRun({ part: 3 })
    run.ending = "won"
    endRun(legacy, run)
  }
  const fallen = newRun({ part: 3 })
  fallen.ending = "fallen"
  endRun(legacy, fallen)
  expect(timesBeaten(legacy.family)).toEqual({ weighHouse: 2 })
  expect(leftOf(legacy)?.beaten?.weighHouse).toBe(2)
})
