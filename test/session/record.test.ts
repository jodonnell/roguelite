import { describe, expect, it } from "vitest"
import { isRecord } from "@/src/session/record"
import { createOldGuild } from "../sim/guild"

const ringersWith = (...all: number[]) => {
  const [one] = createOldGuild().ringers
  return all.map((gold) => ({ ...one, gold }))
}

describe("a record of gold", () => {
  it("is more than anybody of the guild had", () => {
    expect(isRecord(31, ringersWith(12, 30))).toBe(true)
    expect(isRecord(30, ringersWith(12, 30))).toBe(false)
  })

  it("isn't for the first who brings any", () => {
    expect(isRecord(50, [])).toBe(false)
    expect(isRecord(50, ringersWith(0, 0))).toBe(false)
  })
})
