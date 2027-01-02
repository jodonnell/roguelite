import { describe, expect, it } from "vitest"
import { lossOf } from "@/src/sim/help"
import { parts } from "@/src/sim/parts"
import { atBoss } from "./play"

describe("a lord that the family has never beaten", () => {
  /** What a blow takes from it, after so many wins. */
  const loss = (part: number, times: number) => {
    const { boss } = parts[part]
    return lossOf(atBoss(boss, { part, beaten: { [boss]: times } }), 10)
  }

  it("is easier to fell than later, if it is the first of the castle", () => {
    expect(loss(0, 0)).toBeGreaterThan(loss(0, 1))
    expect(loss(0, 2)).toBe(loss(0, 1))
  })

  it("is as it always is further in", () => {
    for (let part = 1; part < parts.length; part += 1)
      expect(loss(part, 0)).toBe(loss(part, 1))
  })
})
