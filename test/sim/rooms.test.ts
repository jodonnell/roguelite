import { describe, expect, it } from "vitest"
import { CELL, SCREEN_COLUMNS, SCREEN_ROWS } from "@/src/sim/grid"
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
      .map(([, template]) => readPicture(template))
  const fits = (kind: Kind, sides: Side[]) =>
    plansOf(kind).some(({ doors }) =>
      sides.every((side) => doors.some((door) => door.side === side)),
    )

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

  it.each(templates.filter(([, { kind }]) => kind === "hall"))(
    "has foes in the hall %s",
    (_, template) => {
      const foes = readPicture(template).marks.filter(({ mark }) =>
        foeByMark(mark),
      )
      expect(foes).not.toEqual([])
    },
  )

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
    const boxAt = (side: Side) => doors.find((door) => door.side === side)?.box
    expect(boxAt("top")).toEqual({
      left: CELL,
      right: 3 * CELL,
      top: 0,
      bottom: CELL,
    })
    expect(boxAt("left")?.bottom).toBe(3 * CELL)
    expect(marks).toEqual([{ mark: "o", x: 2.5 * CELL, y: 3 * CELL }])
  })

  const openAt = (side: Side) => {
    const plan = readPicture(picture)
    return gridWith(
      plan,
      plan.doors.filter((door) => door.side === side),
    )
  }

  it("leaves open only the doors that lead somewhere", () => {
    const grid = openAt("left")
    expect(grid[1][0]).toBe("empty")
    expect(grid[1][3]).toBe("solid")
    expect(grid[0][1]).toBe("solid")
    expect(grid[4][2]).toBe("solid")
    // No hollow is left under the platforms over the door.
    expect(grid[3][2]).toBe("solid")
    expect(openAt("bottom")[3][2]).toBe("platform")
  })

  it("refuses a door that isn't at the edge", () => {
    expect(() => readPicture("####\n#.L#\n####")).toThrow(/door/)
  })

  /** Screens side by side and over each other: walled all round, or not there. */
  const pictureOf = (screens: readonly string[], doors: Mark[] = []) => {
    const rows = screens.flatMap((line) =>
      Array.from({ length: SCREEN_ROWS }, (_, row) =>
        [...line].flatMap((screen) =>
          Array.from({ length: SCREEN_COLUMNS }, (__, column) => {
            const isEdge =
              column % (SCREEN_COLUMNS - 1) === 0 ||
              row % (SCREEN_ROWS - 1) === 0
            const mark: string = screen === " " ? "%" : isEdge ? "#" : "."
            return mark
          }),
        ),
      ),
    )
    for (const { mark, column, row } of doors) rows[row][column] = mark
    return rows.map((row) => row.join("")).join("\n")
  }
  type Mark = { mark: string; column: number; row: number }

  it("knows which screens of a large room are there", () => {
    expect(readPicture(picture).screens).toEqual([{ column: 0, row: 0 }])
    expect(readPicture(pictureOf(["O ", "OO"])).screens).toEqual([
      { column: 0, row: 0 },
      { column: 0, row: 1 },
      { column: 1, row: 1 },
    ])
  })

  it("finds a door on each screen of a side, and beside what isn't there", () => {
    const { doors } = readPicture(
      pictureOf(
        ["O ", "OO"],
        [
          { mark: "L", column: 0, row: 5 },
          { mark: "L", column: 0, row: SCREEN_ROWS + 5 },
          { mark: "R", column: SCREEN_COLUMNS - 1, row: 5 },
          { mark: "T", column: SCREEN_COLUMNS + 5, row: SCREEN_ROWS },
        ],
      ),
    )
    expect(doors.map(({ side, screen }) => ({ side, ...screen }))).toEqual([
      { side: "left", column: 0, row: 0 },
      { side: "right", column: 0, row: 0 },
      { side: "top", column: 1, row: 1 },
      { side: "left", column: 0, row: 1 },
    ])
  })

  it("refuses two doors at one side of a screen", () => {
    expect(() => readPicture("#TT##T#\n#.....#\n#######")).toThrow(/doors/)
    expect(() => readPicture("L...#\n#...#\nL...#")).toThrow(/doors/)
  })

  it("refuses a door between two screens of one room", () => {
    const between = { mark: "R", column: SCREEN_COLUMNS - 1, row: 5 }
    expect(() => readPicture(pictureOf(["OO"], [between]))).toThrow(/door/)
  })

  it("lets one go out by a door to where the room isn't, if it is open", () => {
    const plan = readPicture(
      pictureOf(
        ["O ", "OO"],
        [{ mark: "R", column: SCREEN_COLUMNS - 1, row: 5 }],
      ),
    )
    expect(gridWith(plan, plan.doors)[5][SCREEN_COLUMNS]).toBe("empty")
    expect(gridWith(plan, plan.doors)[6][SCREEN_COLUMNS]).toBe("solid")
    expect(gridWith(plan, [])[5][SCREEN_COLUMNS]).toBe("solid")
  })
})

describe("what a picture says for the drawing", () => {
  const plan = readPicture({
    picture: `
########
#.O....#
#...OO.#
#.==...#
#......#
#==-~==#
########
`,
    ledges: { "=": "shelf" },
    greats: { O: "clock" },
  })

  it("has ledges with a word of their own, which hold like a platform", () => {
    expect(plan.grid[3].slice(1, 5)).toEqual([
      "empty",
      "platform",
      "platform",
      "empty",
    ])
    const shelf = (column: number, row: number) => ({
      word: "shelf",
      column,
      row,
      length: 2,
    })
    expect(plan.ledges).toEqual([shelf(2, 3), shelf(1, 5), shelf(5, 5)])
  })

  it("has great things as large as all of their marks, in nobody's way", () => {
    expect(plan.greats).toEqual([
      {
        word: "clock",
        box: { left: 2 * CELL, right: 6 * CELL, top: CELL, bottom: 3 * CELL },
      },
    ])
    expect(plan.grid[1]).not.toContain("platform")
    expect(plan.marks).toEqual([])
  })
})
