import { describe, expect, it } from "vitest"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { statsOf } from "@/src/sim/heirs"
import { startRun } from "@/src/sim/run"
import { crowdOf } from "@/test/sim/crowd"

/** How many foes there are in the fullest room of a castle, except the hall of its lord. */
const fullest = (gone: number, random: number) => {
  const heir = FIRST_HEIR
  const stats = statsOf(heir, {})
  const { rooms, castle } = startRun({ random, heir, stats, color: 1, gone })
  const counts = rooms.map(({ foes }, i) =>
    i === castle.boss ? 0 : crowdOf(foes.map(({ kind }) => kind)),
  )
  return Math.max(...counts)
}

describe("the second castle", () => {
  it("is fuller than the first, but only by a small step", () => {
    const seeds = Array.from({ length: 20 }, (_, i) => i)
    const of = (gone: number) =>
      Math.max(...seeds.map((seed) => fullest(gone, seed)))
    const [first, second, third] = [of(0), of(1), of(2)]
    expect(second).toBeGreaterThan(first)
    expect(third).toBeGreaterThanOrEqual(second)
    // It is a small step: see `youngFamily.test.ts` for those after it.
    expect(second - first).toBeLessThanOrEqual(1)
  })
})
