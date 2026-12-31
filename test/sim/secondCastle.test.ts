import { describe, expect, it } from "vitest"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { statsOf } from "@/src/sim/heirs"
import { startRun } from "@/src/sim/run"

/** How many foes there are in the fullest room of a castle, except the hall of its lord. */
const fullest = (gone: number, random: number) => {
  const heir = FIRST_HEIR
  const stats = statsOf(heir, {})
  const { rooms, castle } = startRun({ random, heir, stats, color: 1, gone })
  const counts = rooms.map(({ foes }, i) =>
    i === castle.boss ? 0 : foes.length,
  )
  return Math.max(...counts)
}

describe("the second castle", () => {
  it("is fuller than the first, and never as full as the third may be", () => {
    const seeds = Array.from({ length: 20 }, (_, i) => i)
    const of = (gone: number) =>
      Math.max(...seeds.map((seed) => fullest(gone, seed)))
    const [first, second, third] = [of(0), of(1), of(2)]
    expect(second).toBeGreaterThan(first)
    // The step up to it is no higher than the one after it.
    expect(second - first).toBeLessThanOrEqual(third - second)
  })
})
