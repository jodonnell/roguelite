import { describe, expect, it } from "vitest"
import { isRecord } from "@/src/session/record"
import { createOldFamily } from "../sim/family"

const familyWith = (...all: number[]) => {
  const [one] = createOldFamily().family
  return all.map((gold) => ({ ...one, gold }))
}

describe("a record of gold", () => {
  it("is more than anybody of the family had", () => {
    expect(isRecord(31, familyWith(12, 30))).toBe(true)
    expect(isRecord(30, familyWith(12, 30))).toBe(false)
  })

  it("isn't for the first who brings any", () => {
    expect(isRecord(50, [])).toBe(false)
    expect(isRecord(50, familyWith(0, 0))).toBe(false)
  })
})
