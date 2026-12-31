import { describe, expect, it } from "vitest"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL } from "@/src/sim/grid"
import { readPicture } from "@/src/sim/rooms/template"

const { grid } = readPicture(String.raw`
################################
#####//........................#
#..............................#
#..............................#
#...............//##############
################################
`)
const GROUND = 5 * CELL

describe("what finds put on the floor", () => {
  it("lies on a slope", () => {
    const halfway = floorUnder(grid, 17 * CELL, 2 * CELL)
    expect(halfway).toBe(GROUND - CELL / 2)
  })

  it("falls from under a ceiling that slants", () => {
    expect(floorUnder(grid, 6 * CELL, 1.9 * CELL)).toBe(GROUND)
  })
})
