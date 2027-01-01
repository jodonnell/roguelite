import { describe, expect, it } from "vitest"
import { newRun } from "../sim/play"
import { clone } from "./clone"

/** All that can be changed in something, however deep. */
const partsOf = (value: unknown, all = new Set<unknown>()): Set<unknown> => {
  if (typeof value !== "object" || value === null || all.has(value)) return all
  all.add(value)
  const parts = value instanceof Map || value instanceof Set ? [...value] : []
  for (const part of [...parts, ...Object.values(value)]) partsOf(part, all)
  return all
}

describe("a clone", () => {
  it("is the same as the run, and shares nothing with it", () => {
    const run = newRun()
    const copy = clone(run)
    expect(copy).toEqual(run)
    const own = partsOf(run)
    expect([...partsOf(copy)].filter((part) => own.has(part))).toEqual([])
  })

  it("has what was the same one twice only once", () => {
    const stats = { health: 3 }
    const copy = clone({ before: stats, now: new Map([["hero", stats]]) })
    expect(copy.now.get("hero")).toBe(copy.before)
  })

  it("isn't made of what isn't plain data", () => {
    expect(() => clone({ act: () => {} })).toThrow()
    expect(() => clone([new Date()])).toThrow()
  })
})
