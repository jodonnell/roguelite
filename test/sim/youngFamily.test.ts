import { describe, expect, it } from "vitest"
import { sinceOf } from "@/src/sim/almanac"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import { statsOf } from "@/src/sim/ringers"
import { startRun } from "@/src/sim/run"

const SEEDS = Array.from({ length: 24 }, (_, seed) => seed)

/** How many foes one has to beat in the fullest room of a castle, with all who come later. */
const fullestFor = (gone: number, random: number) => {
  const ringer = FIRST_RINGER
  const stats = statsOf(ringer, {})
  const { rooms, castle } = startRun({ random, ringer, stats, color: 1, gone })
  const counts = rooms.map(({ foes, siege }, i) =>
    i === castle.boss ? 0 : foes.length + (siege?.waves.flat().length ?? 0),
  )
  return Math.max(...counts)
}
const meanFor = (gone: number) =>
  SEEDS.reduce((sum, seed) => sum + fullestFor(gone, seed), 0) / SEEDS.length

describe("the first castles of a family", () => {
  const byRinger = [1, 2, 3, 4, 5, 6, 7, 8].map(meanFor)

  it("get fuller ringer by ringer, and by no more than three foes at once", () => {
    const steps = byRinger.slice(1).map((count, i) => count - byRinger[i])
    expect(Math.max(...steps)).toBeLessThan(3)
    expect(byRinger[3]).toBeGreaterThan(byRinger[0])
    expect(byRinger[7]).toBeGreaterThan(byRinger[3])
  })

  it("are still far from full for the third ringer", () => {
    expect(byRinger[1]).toBeLessThan((byRinger[0] + byRinger[7]) / 2)
  })

  it("are not full yet for the fifth ringer, and so a slope and no wall", () => {
    const [second, , , fifth] = byRinger
    expect(fifth).toBeLessThan((second + 2 * meanFor(16)) / 3)
  })

  it("have foes that work together before they have a hall with many waves", () => {
    const together = sinceOf("custom", "pairs")
    expect(together).toBeLessThan(sinceOf("custom", "siege"))
  })
})
