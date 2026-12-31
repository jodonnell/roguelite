import type { Box } from "@/src/sim/body"
import type { FurnitureName } from "@/src/sim/furniture"
import { CELL, type Cell, type Grid } from "@/src/sim/grid"
import type { TrapPlan } from "@/src/sim/traps/trap"

/*
 * A room is drawn as a picture of 32 by 18 marks:
 *
 *   .  empty            L R T B  a door at the left, right, top or bottom edge
 *   #  solid            @        where a new heir comes in
 *   -  platform         o $      a jar, a chest
 *   0 to 9          what `furniture` says: a piece that can be played with
 *   ^  spikes           others   a foe, by the mark in its file
 *   ~  leaf: a platform that gives way for a while when it is stood on. All
 *      that touch are one. No door may be out of reach without them.
 *
 * A door that leads nowhere is walled up. Over a door in the floor goes a row
 * of platforms, to stand on. Side doors are three cells high.
 */
export type Kind = "start" | "hall" | "treasure" | "boss"

export type RoomTemplate = Readonly<{
  kind: Kind
  picture: string
  /** Its name, and one line of its story. They are shown when one first enters. */
  name?: string
  tale?: string
  /** Which piece of furniture each number in the picture is. */
  furniture?: Readonly<Record<number, FurnitureName>>
  /** What the castle itself does in it: see `src/sim/traps/`. */
  traps?: readonly TrapPlan[]
}>

export const trapsOf = ({ traps = [] }: RoomTemplate) => traps

export type Side = "left" | "right" | "top" | "bottom"
export const SIDES: readonly Side[] = ["left", "right", "top", "bottom"]

/** Something that stands in a room: the middle of its feet. */
type Mark = Readonly<{ mark: string; x: number; y: number }>

export type Plan = Readonly<{
  /** With all doors open. */
  grid: Grid
  /** The cells that each door takes up in the wall. */
  doors: Readonly<Partial<Record<Side, Box>>>
  marks: readonly Mark[]
}>

const CELLS: Record<string, Cell> = {
  "#": "solid",
  "-": "platform",
  "~": "leaf",
  "^": "spikes",
}
const DOORS: Record<string, Side> = {
  L: "left",
  R: "right",
  T: "top",
  B: "bottom",
}

const around = (a: Box | undefined, b: Box): Box =>
  a
    ? {
        left: Math.min(a.left, b.left),
        right: Math.max(a.right, b.right),
        top: Math.min(a.top, b.top),
        bottom: Math.max(a.bottom, b.bottom),
      }
    : b

export const readPicture = (picture: string): Plan => {
  const rows = picture.trim().split("\n")
  const doors: Partial<Record<Side, Box>> = {}
  const marks: Mark[] = []

  const read = (mark: string, column: number, row: number): Cell => {
    const box: Box = {
      left: column * CELL,
      right: (column + 1) * CELL,
      top: row * CELL,
      bottom: (row + 1) * CELL,
    }
    const side = DOORS[mark]
    if (side) {
      const isAtEdge = {
        left: column === 0,
        right: column === rows[row].length - 1,
        top: row === 0,
        bottom: row === rows.length - 1,
      }
      if (!isAtEdge[side]) throw new Error(`The ${side} door isn't at the edge`)
      doors[side] = around(doors[side], box)
    } else if (mark !== "." && !CELLS[mark]) {
      marks.push({ mark, x: box.left + CELL / 2, y: box.bottom })
    }
    return CELLS[mark] ?? "empty"
  }

  const grid = rows.map((row, y) => [...row].map((mark, x) => read(mark, x, y)))
  return { grid, doors, marks }
}

/** The cells of a room in which only these doors are open. */
export const gridWith = (plan: Plan, open: readonly Side[]): Cell[][] => {
  const walls = SIDES.filter((side) => !open.includes(side)).flatMap(
    (side) => plan.doors[side] ?? [],
  )
  const isWalledUp = (column: number, row: number) =>
    walls.some(
      ({ left, right, top, bottom }) =>
        column * CELL >= left &&
        column * CELL < right &&
        row * CELL >= top &&
        row * CELL < bottom,
    )
  // The platforms over a door in the floor go with it.
  const { bottom: hatch } = plan.doors
  const isOverHatch = (column: number, row: number) =>
    hatch !== undefined &&
    !open.includes("bottom") &&
    (row + 1) * CELL === hatch.top &&
    column * CELL >= hatch.left &&
    column * CELL < hatch.right
  return plan.grid.map((cells, row) =>
    cells.map((cell, column) =>
      isWalledUp(column, row) || isOverHatch(column, row) ? "solid" : cell,
    ),
  )
}
