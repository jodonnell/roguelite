import { describe, expect, it } from "vitest"
import { goDeeper } from "@/src/sim/descent"
import { createLegacy, endRun, leftOf, type Legacy } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { beginWay } from "@/src/sim/way"
import { comeInto, newRun } from "./play"

/** One of the family sets out here, and gets past so many lords. */
const goOut = (legacy: Legacy, part: number, lords: number, last = 4) => {
  let run: Run = newRun({ part, last })
  for (let i = 0; i < lords; i += 1) {
    if (i > 0) run = goDeeper(run)
    comeInto(run, run.castle.boss)
    beginWay(run)
  }
  endRun(legacy, Object.assign(run, { ending: "fallen" }))
}
const beatenBy = (legacy: Legacy) => leftOf(legacy)?.beaten

describe("how often a family has beaten each lord", () => {
  it("is never, for one that has only fallen", () => {
    const legacy = createLegacy(1)
    goOut(legacy, 0, 0)
    expect(beatenBy(legacy)?.some((times) => times > 0)).toBe(false)
  })

  it("counts each lord by itself, wherever the heir set out", () => {
    const legacy = createLegacy(1)
    goOut(legacy, 0, 1)
    goOut(legacy, 0, 2)
    goOut(legacy, 1, 1)
    expect(beatenBy(legacy)?.slice(0, 3)).toEqual([2, 2, 0])
  })

  it("is known to those who go on into the next part", () => {
    const legacy = createLegacy(1)
    goOut(legacy, 0, 1)
    const run = newRun({ part: 0, last: 4 })
    run.left = leftOf(legacy)
    expect(goDeeper(run).left?.beaten?.[0]).toBe(1)
  })
})
