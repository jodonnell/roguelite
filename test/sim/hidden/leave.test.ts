import { describe, expect, it } from "vitest"
import { isStoneAt } from "@/src/sim/grid"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { HIDDEN_NAMES } from "@/src/sim/hidden/names"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { newRun } from "../play"
import { getThrough } from "../rooms/getThrough"

const HEROES = Object.keys(heroes) as HeroName[]

describe.each(HIDDEN_NAMES)("the hidden room %s", (name) => {
  const { doors, marks, grid } = readPicture(rooms[name])
  const arrival = marks.filter(({ mark }) => mark === "@")

  it("has one place where one comes in, and doors", () => {
    expect(arrival).toHaveLength(1)
    expect(doors.length).toBeGreaterThan(0)
  })

  it("has room where one comes in, also for the head", () => {
    const [{ x, y }] = arrival
    const { width, height } = newRun({}).hero
    for (const column of [x - width / 2, x, x + width / 2 - 1]) {
      for (const row of [y - height, y - height / 2, y - 1]) {
        expect(isStoneAt(grid, column, row)).toBe(false)
      }
    }
  })

  const ways = HEROES.flatMap((hero) => doors.map((_, out) => ({ hero, out })))
  it.each(ways)("lets the $hero out again by door $out, unhurt", (way) => {
    const { hero, out } = way
    expect(getThrough(name, hero, { by: arrival[0], out })).not.toBeNull()
  })
})
