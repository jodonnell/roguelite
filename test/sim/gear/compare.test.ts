import { describe, expect, it } from "vitest"
import { pieceNames, pieceOf } from "@/src/sim/gear"
import { compare } from "@/src/sim/gear/compare"
import { inField, putOn, someOf } from "./dress"

const bare = () => {
  const run = inField("latePost", 0)
  putOn(run, {})
  return run
}

describe("a piece beside the one that is worn", () => {
  it("only makes better, where nothing is worn", () => {
    for (const piece of pieceNames) {
      const { changes, old } = compare(bare(), { piece, tier: 0 })
      expect(old).toBeUndefined()
      expect(changes.length).toBeGreaterThan(0)
      expect(changes.every(({ isBetter }) => isBetter)).toBe(true)
    }
  })

  it("tells what gets better, and what gets worse", () => {
    const run = bare()
    putOn(run, { head: { piece: "knockerCap", tier: 0 } })
    const { changes, old } = compare(run, { piece: "snufferHat", tier: 0 })
    expect(old?.piece).toBe("knockerCap")
    const isBetter = (stat: string) =>
      changes.find((change) => change.stat === stat)?.isBetter
    expect(isBetter("damage")).toBe(true)
    expect(isBetter("health")).toBe(false)
    expect(isBetter("answer")).toBe(false)
    expect(isBetter("speed")).toBeUndefined()
  })

  it("is only better in a higher tier", () => {
    const run = bare()
    putOn(run, { head: { piece: "knockerCap", tier: 0 } })
    const { changes, sets } = compare(run, { piece: "knockerCap", tier: 1 })
    expect(changes.every(({ isBetter }) => isBetter)).toBe(true)
    // And no set grows or shrinks by it.
    expect(sets).toEqual([{ set: "nightPorter", before: 1, after: 1 }])
  })

  it("counts the sets that it would grow, and those that it would break", () => {
    const run = bare()
    putOn(run, someOf("nightPorter", 2))
    const { sets } = compare(run, { piece: "bellBonnet", tier: 0 })
    expect(sets).toEqual([
      { set: "sundayBell", before: 0, after: 1 },
      { set: "nightPorter", before: 2, after: 1 },
    ])
  })

  it("has words for each of these", () => {
    const run = bare()
    for (const piece of pieceNames) {
      const slot = pieceOf(piece).slot
      expect(compare(run, { piece, tier: 4 }).slot).toBe(slot)
      for (const { words, by } of compare(run, { piece, tier: 4 }).changes) {
        expect(words).not.toBe("")
        expect(Math.round(by)).toBe(by)
        expect(by).not.toBe(0)
      }
    }
  })
})
