import type { Mood } from "@/src/draw/moods/mood"
import { CELL } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import type { Cells } from "../cells"
import { mixed } from "../doors"
import { type Letter, letter, letterNames } from "./letters"
import { toLayer } from "../layers"
import { scatter } from "../noise"
import { cornerVault } from "../ribs"
import { box, limb, type Points } from "../shapes"
import type { Cutter, Glass, Sheet } from "../sheet"
import { stoneOf } from "../slants"
import type { Place } from "./place"

/*
 * The inside of a book, where light is turned round. What is black holds: walls and
 * floors are ink. All that is pale is only paper, and what is printed on it.
 */

/** How much of its light paper has in a fight. */
const DIM = 0.48
const CREAM = "#ffd99a"
const SEPIA = "#7a5a3c"
/** Darker than anything that hurts, and never alight. */
const RUBRIC = ["#a03c30", "#92342c"]
const INK = ["#1a1826", "#201d2c", "#161420"]

const channels = (color: string) =>
  [1, 3, 5].map((from) => parseInt(color.slice(from, from + 2), 16))
const lightOf = (color: string) => {
  const [red, green, blue] = channels(color)
  return (red * 0.3 + green * 0.55 + blue * 0.15) / 255
}
/** The few colors that a book is printed in, each for a part of the rainbow. */
const WARM = "#dca23c"
const LEAF = "#8c9a58"
const COLD = "#5d86a0"
const WINE = "#b85a48"
/** Which of them comes nearest to a color, or sepia where there is hardly any. */
const inkOf = (color: string): string => {
  const [red, green, blue] = channels(color)
  const [most, least] = [Math.max(red, green, blue), Math.min(red, green, blue)]
  if (most - least < most * 0.16) return SEPIA
  if (most === blue) return red > green * 1.12 ? WINE : COLD
  if (most === green) return blue > red ? COLD : LEAF
  return blue > green || green < red * 0.58 ? WINE : WARM
}

const reachOf = (points: Points, at: 0 | 1) => {
  const along = points.filter((_, i) => i % 2 === at)
  return Math.max(...along) - Math.min(...along)
}
/** In cells, both ways: a page, and no picture on it. */
const LEAST_FIELD = 7
/** What was as dark as this is a line of ink. */
const LINE = 0.09

/** What the page itself is, whatever was there: one calm sheet without panes. */
const sheetGlass = (colors: readonly string[], part = 0.14): Glass => ({
  colors: [mixed(CREAM, inkOf(colors[0]), part)],
  light: 0.98,
  unlit: DIM,
  lead: 0.6,
  inner: 0,
  even: 1,
})

/** Cuts the same shapes, as if they were printed on paper and colored by hand. */
const printed =
  (cut: Cutter): Cutter =>
  (points, glass) => {
    const { colors, light = 0.5, shines, isHole, lead = 5, inner = 2.6 } = glass
    const isField =
      reachOf(points, 0) >= LEAST_FIELD * CELL &&
      reachOf(points, 1) >= LEAST_FIELD * CELL
    if (isHole) return cut(points, sheetGlass([SEPIA], 0.2))
    if (isField && !shines) return cut(points, sheetGlass(colors))
    const bright = typeof light === "number" ? light : 0.45
    cut(points, {
      ...glass,
      colors: colors.map((color) => {
        if (lightOf(color) * bright < LINE) return mixed(CREAM, SEPIA, 0.4)
        return mixed(CREAM, inkOf(color), shines ? 0.56 : 0.2)
      }),
      light: shines ? 0.96 : 0.9 + 0.12 * bright,
      unlit: DIM,
      shines: false,
      even: 1,
      lead: lead * 0.16,
      inner: inner * 0.1,
    })
  }

/** What is solid and isn't stone: the same things, steeped in ink. */
const inked =
  (cut: Cutter): Cutter =>
  (points, glass) =>
    cut(points, {
      ...glass,
      colors: glass.colors.map((color) => mixed(color, INK[1], 0.66)),
      light: 0.5,
      unlit: 0.86,
      shines: false,
    })

type Great = readonly [Letter, x: number, y: number, high: number]
/** The letter that each room begins with, by its middle and its height in cells. */
const GREAT: Partial<Record<RoomName, readonly Great[]>> = {
  tornDays: [
    ["3", 10.5, 26, 12],
    ["1", 20.5, 26, 12],
  ],
  writingMachine: [
    ["A", 5, 5.5, 8],
    ["S", 27, 5.5, 8],
  ],
  countingRoom: [
    ["1", 13, 8.5, 13],
    ["3", 48, 8.5, 13],
  ],
  pageWell: [
    ["E", 9, 28, 11],
    ["N", 23, 28, 11],
  ],
  paperBridge: [
    ["S", 12, 9, 15],
    ["O", 48, 9, 15],
  ],
  pendulumLoft: [
    ["N", 16, 26, 14],
    ["O", 16, 43, 14],
  ],
  redPen: [
    ["?", 47, 14, 20],
    ["R", 13, 27, 11],
  ],
  runOn: [
    ["A", 18, 8, 12],
    ["N", 77, 8, 12],
  ],
  contraryRoom: [
    ["N", 23, 9, 10],
    ["O", 9, 27, 10],
  ],
}
const greatLetters = (name: RoomName | undefined): readonly Great[] =>
  (name && GREAT[name]) ?? []

/** They are farther back than all pictures, on the page itself. */
const cutGreatLetters = (cut: Cutter, all: readonly Great[], room: Cells) => {
  for (const [name, u, v, high] of all) {
    const { x, y } = toLayer("hall", room, u * CELL, v * CELL)
    for (const stroke of letter(name, x, y, high * CELL))
      cut(stroke, {
        colors: [mixed(CREAM, SEPIA, 0.3)],
        light: 0.94,
        unlit: DIM,
        lead: 0,
        inner: 0,
        even: 1,
      })
  }
}

/** What a room of the book is trimmed with, whatever it is elsewhere. */
const COLORS: Partial<Mood> = {
  wall: [CREAM],
  column: ["#c8ac78", "#d2b684"],
  niche: ["#b89868", "#c2a272"],
  deep: INK,
  stone: INK,
  rim: INK,
  deck: ["#b9a680", "#c2b08a"],
  prop: ["#4a3c34", "#54453a"],
}

type Inked = Readonly<{
  sheet: Sheet
  cells: Cells
  mood: Mood
  seed: number
  hasStairs: boolean
}>

/** The lines of a margin that nobody was to write beyond, along each wall. */
const cutMargins = (cut: Cutter, cells: Cells) => {
  const { isSolid, at, rows, columns } = cells
  const red = { colors: RUBRIC, light: 0.9, unlit: DIM, lead: 0, even: 1 }
  for (const side of [-1, 1] as const) {
    for (let column = 0; column < columns; column += 1) {
      const isEdge = (row: number) =>
        row < rows && isSolid(column, row) && at(column + side, row) === "empty"
      for (let row = 0; row < rows; row += 1) {
        if (!isEdge(row) || (row > 0 && isEdge(row - 1))) continue
        let to = row
        while (isEdge(to)) to += 1
        if (to - row < 4) continue
        const x = (side < 0 ? column : column + 1) * CELL
        const from = toLayer("hall", cells, x, row * CELL)
        const end = toLayer("hall", cells, x, to * CELL)
        for (const [far, wide] of [
          [46, 5],
          [57, 2],
        ]) {
          const left = from.x + side * far - wide / 2
          cut(box(left, from.y, wide, end.y - from.y), red)
        }
      }
    }
  }
}

const BLACK = { colors: INK, light: 0.34, unlit: 0.9, even: 1 }

/** How large the letters are that are left white in thick ink, in cells. */
const TYPE = { most: 5, least: 2 }

/** Letters that were left out of the ink, where there is enough of it. */
const cutType = ({ sheet, cells, seed }: Inked) => {
  const { isSolid, rows, columns } = cells
  const taken = new Set<string>()
  const isFree = (x: number, y: number, size: number) => {
    for (let row = y - 1; row <= y + size; row += 1)
      for (let column = x - 1; column <= x + size; column += 1)
        if (
          !isSolid(column, row) ||
          column < 0 ||
          row < 0 ||
          column >= columns ||
          row >= rows ||
          taken.has(`${column} ${row}`)
        )
          return false
    return true
  }
  for (let size = TYPE.most; size >= TYPE.least; size -= 1)
    for (let y = 1; y + size < rows; y += 1)
      for (let x = 1; x + size < columns; x += 1) {
        if (!isFree(x, y, size)) continue
        for (let row = y; row < y + size; row += 1)
          for (let column = x; column < x + size; column += 1)
            taken.add(`${column} ${row}`)
        const key = x * 31 + y * 7
        const name =
          letterNames[Math.floor(scatter(key, seed) * letterNames.length)]
        const isRed = scatter(key, seed + 1) < 0.16
        for (const stroke of letter(
          name,
          (x + size / 2) * CELL,
          (y + size / 2) * CELL,
          size * CELL * 0.8,
        ))
          sheet.cut(stroke, {
            ...BLACK,
            colors: isRed ? RUBRIC : ["#8a7c68"],
            light: isRed ? 0.42 : 0.3,
            unlit: 0.74,
            lead: 0,
          })
      }
}

/** Ink runs down from a ceiling, and dries before it is long. */
const cutRuns = ({ sheet, cells, seed }: Inked) => {
  const { isSolid, isStone, rows } = cells
  const all = cells.stretches(
    (column, row) =>
      row < rows - 1 && isSolid(column, row) && !isStone(column, row + 1),
  )
  for (const { from, to, row } of all) {
    const y = (row + 1) * CELL
    for (let x = from * CELL + 24; x < to * CELL - 20; x += 30) {
      const key = Math.round(x)
      if (scatter(key, seed + row) < 0.62) continue
      const long = 12 + scatter(key, seed + 3) ** 3 * 74
      const wide = 7 + scatter(key, seed + 5) * 6
      sheet.cut(
        [
          x - wide * 2,
          y - 12,
          x + wide * 2,
          y - 12,
          x + wide * 0.7,
          y + long * 0.3,
          x + wide * 0.55,
          y + long * 0.8,
          x,
          y + long,
          x - wide * 0.55,
          y + long * 0.8,
          x - wide * 0.7,
          y + long * 0.3,
        ],
        { ...BLACK, lead: 2, isSoft: true },
      )
    }
  }
}

/** A corner under a ceiling is filled, as the corner of an old page is. */
const cutCorners = ({ sheet, cells }: Inked) => {
  const { isSolid, at, rows, columns } = cells
  const isOpen = (column: number, row: number) => at(column, row) === "empty"
  for (let row = 1; row < rows; row += 1)
    for (let column = 0; column < columns; column += 1) {
      if (!isOpen(column, row) || !isSolid(column, row - 1)) continue
      for (const way of [1, -1] as const) {
        if (!isSolid(column - way, row) || at(column - way, row) === undefined)
          continue
        let right = 0
        while (
          isOpen(column + way * right, row) &&
          isSolid(column + way * right, row - 1)
        )
          right += 1
        let down = 0
        while (isOpen(column, row + down) && isSolid(column - way, row + down))
          down += 1
        const reach = Math.min(170, right * CELL * 0.5, down * CELL * 0.5)
        if (reach < 70) continue
        const x = (way > 0 ? column : column + 1) * CELL
        sheet.cut(cornerVault(x, row * CELL, way, reach), BLACK)
      }
    }
}

/** All that is solid, but for its gold: black, with an edge as the brush left it. */
const cutInk = (options: Inked) => {
  const { sheet, cells, seed, hasStairs } = options
  const { isSolid, isStone, rows, columns } = cells
  cutCorners(options)
  sheet.lay(stoneOf(cells, hasStairs), { ...BLACK, lead: 4 })
  cutType(options)
  for (const side of [-1, 1] as const)
    for (let column = 0; column < columns; column += 1) {
      const isEdge = (row: number) =>
        row >= 0 &&
        row < rows &&
        isSolid(column, row) &&
        !isStone(column + side, row)
      for (let row = 0; row < rows; row += 1) {
        if (!isEdge(row) || isEdge(row - 1)) continue
        let to = row
        while (isEdge(to)) to += 1
        const x = (side < 0 ? column : column + 1) * CELL
        const count = Math.max(2, Math.round(((to - row) * CELL) / 64))
        const wave = Array.from({ length: count + 1 }, (_, i) => [
          x + side * (scatter(i, seed + x) * 8 - 5),
          row * CELL + ((to - row) * CELL * i) / count,
        ]).flat()
        sheet.cut(limb(wave, [6]), { ...BLACK, lead: 2 })
      }
    }
  cutRuns(options)
}

export const paper: Place = {
  halls: ["recordHall", "lastWill"],
  isPaper: true,
  // A ledge is a ruled line: nothing has to hold it.
  character: (usual) => ({
    hasSlabs: false,
    ...usual,
    hasNave: false,
    boards: null,
  }),
  colors: COLORS,
  wall({ sheets, cells, name, cutPlain }) {
    cutPlain(printed(sheets.wall.cut))
    cutGreatLetters(sheets.hall.cut, greatLetters(name), cells)
    cutMargins(sheets.hall.cut, cells)
  },
  whereNone: "nothing",
  recede: printed,
  stand: inked,
  threads: COLORS.column,
  stone: { build: cutInk },
}
