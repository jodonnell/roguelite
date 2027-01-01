import { describe, expect, it } from "vitest"
import { ringAt } from "@/src/draw/foes/alarm"

describe("the ring that closes in on a foe that winds up", () => {
  const reach = 90
  const closes = Array.from({ length: 60 }, (_, age) => ringAt(age, reach))
  const seen = closes.filter((wide) => wide !== null)

  it("only ever gets smaller, and never covers the foe itself", () => {
    expect(seen).toEqual(seen.toSorted((a, b) => b - a))
    expect(Math.min(...seen)).toBeGreaterThanOrEqual(reach)
  })

  it("is gone before the shortest of them strikes", () => {
    expect(closes[26]).toBeNull()
  })

  it("is large for a small foe as well", () => {
    expect(ringAt(0, 10)).toBeGreaterThan(100)
  })
})
