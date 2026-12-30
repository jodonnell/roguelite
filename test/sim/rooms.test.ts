import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { PROPS, propByMark } from "@/src/sim/props"
import { rooms } from "@/src/sim/rooms"
import {
  gridWith,
  type Kind,
  readPicture,
  type Side,
  SIDES,
} from "@/src/sim/rooms/template"
import { foeByMark } from "@/src/sim/stepFoes"

const templates = Object.entries(rooms)

describe("the rooms together", () => {
  const plansOf = (kind: Kind) =>
    templates
      .filter(([, template]) => template.kind === kind)
      .map(([, template]) => readPicture(template.picture))
  const fits = (kind: Kind, sides: Side[]) =>
    plansOf(kind).some(({ doors }) => sides.every((side) => doors[side]))

  it("has a start and a hall for doors on all sides", () => {
    expect(fits("start", [...SIDES])).toBe(true)
    expect(fits("hall", [...SIDES])).toBe(true)
  })

  it("has a treasure room for a door on any side", () => {
    for (const side of SIDES) expect(fits("treasure", [side])).toBe(true)
  })

  it("pays best for the treasure with the most foes around it", () => {
    const treasures = plansOf("treasure").map(({ marks }) => ({
      foes: marks.filter(({ mark }) => foeByMark(mark)).length,
      gold: marks.reduce((sum, { mark }) => {
        const prop = propByMark(mark)
        return sum + (prop ? PROPS[prop].gold : 0)
      }, 0),
    }))
    const most = Math.max(...treasures.map(({ foes }) => foes))
    const paid = treasures.filter(({ foes }) => foes === most)
    for (const { gold } of treasures.filter(({ foes }) => foes < most)) {
      expect(Math.min(...paid.map((one) => one.gold))).toBeGreaterThan(gold)
    }
  })

  it("has a boss room to walk into from the left and from the right", () => {
    expect(fits("boss", ["left"])).toBe(true)
    expect(fits("boss", ["right"])).toBe(true)
  })
})

describe("reading a room's picture", () => {
  const picture = `
#TT#
L..R
L.oR
##-#
##B#
`
  it("finds the doors, and what stands where", () => {
    const { doors, marks } = readPicture(picture)
    expect(doors.top).toEqual({
      left: CELL,
      right: 3 * CELL,
      top: 0,
      bottom: CELL,
    })
    expect(doors.left?.bottom).toBe(3 * CELL)
    expect(marks).toEqual([{ mark: "o", x: 2.5 * CELL, y: 3 * CELL }])
  })

  it("leaves open only the doors that lead somewhere", () => {
    const grid = gridWith(readPicture(picture), ["left"])
    expect(grid[1][0]).toBe("empty")
    expect(grid[1][3]).toBe("solid")
    expect(grid[0][1]).toBe("solid")
    expect(grid[4][2]).toBe("solid")
    // No hollow is left under the platforms over the door.
    expect(grid[3][2]).toBe("solid")
    expect(gridWith(readPicture(picture), ["bottom"])[3][2]).toBe("platform")
  })

  it("refuses a door that isn't at the edge", () => {
    expect(() => readPicture("####\n#.L#\n####")).toThrow(/door/)
  })
})
