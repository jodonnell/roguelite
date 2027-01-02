import { describe, expect, it } from "vitest"
import { sinceOf } from "@/src/sim/almanac"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { statsOf } from "@/src/sim/heirs"
import { startRun } from "@/src/sim/run"
import { crowdOf } from "@/test/sim/crowd"

const SEEDS = Array.from({ length: 24 }, (_, seed) => seed)

/** How many foes one has to beat in the fullest room of a castle, with all who come later. */
const fullestFor = (gone: number, random: number) => {
  const heir = FIRST_HEIR
  const stats = statsOf(heir, {})
  const { rooms, castle } = startRun({ random, heir, stats, color: 1, gone })
  const counts = rooms.map(({ foes, siege }, i) =>
    i === castle.boss
      ? 0
      : crowdOf([
          ...foes.map(({ kind }) => kind),
          ...(siege?.waves.flat() ?? []),
        ]),
  )
  return Math.max(...counts)
}
const meanFor = (gone: number) =>
  SEEDS.reduce((sum, seed) => sum + fullestFor(gone, seed), 0) / SEEDS.length

describe("the first castles of a family", () => {
  const byHeir = [1, 2, 3, 4, 5, 6, 7, 8].map(meanFor)

  it("get fuller heir by heir, and by no more than three foes at once", () => {
    const steps = byHeir.slice(1).map((count, i) => count - byHeir[i])
    expect(Math.max(...steps)).toBeLessThan(3)
    expect(byHeir[3]).toBeGreaterThan(byHeir[0])
    expect(byHeir[7]).toBeGreaterThan(byHeir[3])
  })

  it("are still far from full for the third heir", () => {
    expect(byHeir[1]).toBeLessThan((byHeir[0] + byHeir[7]) / 2)
  })

  it("are not full yet for the fifth heir, and so a slope and no wall", () => {
    const [second, , , fifth] = byHeir
    expect(fifth).toBeLessThan((second + 2 * meanFor(16)) / 3)
  })

  it("have foes that work together before they have a hall with many waves", () => {
    const together = sinceOf("custom", "pairs")
    expect(together).toBeLessThan(sinceOf("custom", "siege"))
  })
})
