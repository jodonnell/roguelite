import { describe, expect, it } from "vitest"
import { readBack, writeDown } from "@/src/sim/writeDown"

const again = <Value>(value: Value) => readBack(writeDown(value)) as Value

describe("what is written down", () => {
  it("is read back as it was, with all that JSON leaves out", () => {
    const state = {
      far: Infinity,
      near: -Infinity,
      none: NaN,
      still: -0,
      left: undefined,
      list: [undefined, null, 1.5, "a", true],
    }
    const read = again(state)
    expect(read).toStrictEqual(state)
    expect(Object.keys(read)).toEqual(Object.keys(state))
  })

  it("has one thing in two places as one thing", () => {
    const foe = { health: 3 }
    const row = ["solid", "empty"]
    const read = again({ foes: [foe], grid: [row, row], caught: foe })
    expect(read.caught).toBe(read.foes[0])
    expect(read.grid[1]).toBe(read.grid[0])
    expect(read).toEqual({ foes: [foe], grid: [row, row], caught: foe })
  })

  it("may hold itself", () => {
    const room: { name: string; self?: object } = { name: "hall" }
    room.self = room
    const read = again(room)
    expect(read.self).toBe(read)
  })

  it.each([() => 1, new Map(), new Set([1]), new Date(0), Symbol("a")])(
    "is nothing that isn't plain data: %s",
    (odd) => {
      expect(() => writeDown({ odd })).toThrow(/odd/)
    },
  )
})
