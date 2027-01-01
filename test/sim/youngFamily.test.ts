import { describe, expect, it } from "vitest"
import { sinceOf } from "@/src/sim/almanac"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { statsOf } from "@/src/sim/heirs"
import { startRun } from "@/src/sim/run"

const SEEDS = Array.from({ length: 24 }, (_, seed) => seed)

/** How many foes one has to beat in the fullest room of a castle, with all who come later. */
const fullestFor = (gone: number, random: number) => {
  const heir = FIRST_HEIR
  const stats = statsOf(heir, {})
  const { rooms, castle } = startRun({ random, heir, stats, color: 1, gone })
  const counts = rooms.map(({ foes, siege }, i) =>
    i === castle.boss ? 0 : foes.length + (siege?.waves.flat().length ?? 0),
  )
  return Math.max(...counts)
}
const meanFor = (gone: number) =>
  SEEDS.reduce((sum, seed) => sum + fullestFor(gone, seed), 0) / SEEDS.length

/** All that there is to beat in a castle on the way to its lord. */
const allFor = (gone: number, random: number, part: number) => {
  const heir = FIRST_HEIR
  const stats = statsOf(heir, {})
  const made = startRun({ random, heir, stats, color: 1, gone, part })
  const { rooms, castle } = made
  return rooms.reduce(
    (sum, { foes, siege }, i) =>
      i === castle.boss
        ? sum
        : sum + foes.length + (siege?.waves.flat().length ?? 0),
    0,
  )
}

describe("the castles of a family that falls again and again", () => {
  it("are not fuller for it in any room, but for a hall with many waves", () => {
    const early = meanFor(1)
    // A hall that shuts for a hoard is new by then, and has its own number.
    for (const gone of [4, 11, 16, 30]) {
      expect(meanFor(gone)).toBeLessThan(early + 2)
    }
  })

  it.each([0, 1, 2, 3, 4])(
    "hold as many foes in part %i, however many have fallen",
    (part) => {
      const meanOf = (gone: number) =>
        SEEDS.reduce((sum, seed) => sum + allFor(gone, seed, part), 0) /
        SEEDS.length
      // All that is new has been met by the first of these.
      const [once, often] = [meanOf(10), meanOf(60)]
      expect(often).toBe(once)
      expect(once).toBeLessThan(meanOf(2) * 1.25)
    },
  )

  it("have foes that work together before they have a hall with many waves", () => {
    const together = sinceOf("custom", "pairs")
    expect(together).toBeLessThan(sinceOf("custom", "siege"))
  })
})
