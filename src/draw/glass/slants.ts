import { CELL } from "@/src/sim/grid"
import { type Cells, lineIn } from "./cells"
import { strips } from "./cuts"
import { box, type Points, type Spans } from "./shapes"
import type { Glass, Sheet } from "./sheet"

/*
 * Stone that isn't square: slopes, stairs, and ceilings that slant. Stairs are
 * walked on as the slope that they follow, and no step is far from that.
 */

/** How high a step is. Three go into a cell. */
const STEP = CELL / 3

/** What is stone in a room, row by row. */
export const stoneOf = (
  { at, isSolid, columns, height }: Cells,
  hasStairs: boolean,
): Spans => ({
  top: 0,
  bottom: height,
  at(y) {
    const row = Math.floor(y / CELL)
    const down = y - row * CELL
    const spans: number[] = []
    const add = (from: number, to: number) => {
      if (to <= from) return
      if (spans.at(-1) === from) spans[spans.length - 1] = to
      else spans.push(from, to)
    }
    for (let column = 0; column < columns; column += 1) {
      const x = column * CELL
      if (isSolid(column, row)) add(x, x + CELL)
      const line = lineIn(at(column, row))
      if (!line) continue
      const { left, right, isRoof } = line
      // The middle of each step is on the line.
      const isStepped = hasStairs && !isRoof
      const depth = isStepped ? (Math.floor(down / STEP) + 0.5) * STEP : down
      const part = Math.max(0, Math.min(1, (depth - left) / (right - left)))
      const isRight = right < left !== isRoof
      if (isRight) add(x + part * CELL, x + CELL)
      else add(x, x + part * CELL)
    }
    return spans
  },
})

type Run = { points: number[]; isRoof: boolean }

/** The lines between stone and air that go on from one cell to the next. */
const runsIn = ({ at, rows, columns }: Cells): Run[] => {
  const runs: Run[] = []
  for (let column = 0; column < columns; column += 1) {
    for (let row = 0; row < rows; row += 1) {
      const line = lineIn(at(column, row))
      if (!line) continue
      const x = column * CELL
      const from = row * CELL + line.left
      const to = row * CELL + line.right
      const known = runs.find(
        ({ points, isRoof }) =>
          isRoof === line.isRoof &&
          points.at(-2) === x &&
          points.at(-1) === from,
      )
      if (known) known.points.push(x + CELL, to)
      else runs.push({ points: [x, from, x + CELL, to], isRoof: line.isRoof })
    }
  }
  return runs
}

/** A band that follows a line, from so far below it to so far. */
const bandAlong = (
  line: readonly number[],
  from: number,
  to: number,
): Points => {
  const back: number[] = []
  for (let i = line.length - 2; i >= 0; i -= 2)
    back.push(line[i], line[i + 1] + to)
  return [...line.map((value, i) => (i % 2 ? value + from : value)), ...back]
}

type Tread = { left: number; right: number; top: number; isDown: boolean }

/** The steps along a line. */
const treadsOf = (points: readonly number[]): Tread[] => {
  const treads: Tread[] = []
  for (let i = 0; i + 3 < points.length; i += 2) {
    const [x, from, , to] = points.slice(i, i + 4)
    const isDown = to > from
    const partOf = (y: number) =>
      Math.max(0, Math.min(1, (y - from) / (to - from)))
    const first = Math.floor(Math.min(from, to) / STEP)
    const count = Math.ceil(Math.max(from, to) / STEP) - first + 1
    const own = Array.from({ length: count }, (_, step) => {
      const top = (first + step) * STEP
      const ends = [top - STEP / 2, top + STEP / 2].map(
        (y) => x + partOf(y) * CELL,
      )
      return { left: Math.min(...ends), right: Math.max(...ends), top, isDown }
    }).filter(({ left, right }) => right > left)
    for (const tread of isDown ? own : own.toReversed()) {
      const last = treads.at(-1)
      // One may go on from cell to cell.
      if (last?.top === tread.top) last.right = tread.right
      else treads.push(tread)
    }
  }
  return treads
}

type Trims = Readonly<{
  /** What lies on all that can be stood on, and at the edges of stone. */
  lip: Glass
  rim: Glass
  lipTop: number
  lipHeight: number
  hasStairs: boolean
  /** Out of doors what slants overhead is cloud, and has no trimming. */
  hasCeilings: boolean
}>

export const cutSlants = (sheet: Sheet, cells: Cells, trims: Trims) => {
  const { lip, rim, lipTop, lipHeight, hasStairs, hasCeilings } = trims
  for (const { points, isRoof } of runsIn(cells)) {
    if (isRoof && !hasCeilings) continue
    if (isRoof) {
      // Two courses follow it: a dark one, and a pale one at its edge.
      sheet.cut(bandAlong(points, -52, -20), {
        ...rim,
        light: 0.32,
        cut: strips(0, 74),
      })
      sheet.cut(bandAlong(points, -22, 0), { ...rim, cut: strips(0, 92) })
      continue
    }
    if (!hasStairs) {
      const band = bandAlong(points, lipTop, lipTop + lipHeight)
      sheet.cut(band, { ...lip, cut: strips(0, 60) })
      continue
    }
    for (const { left, right, top, isDown } of treadsOf(points)) {
      const riser = isDown ? right - 6 : left
      if (right - left > 24) sheet.cut(box(riser, top + 6, 6, STEP - 4), rim)
      sheet.cut(box(left, top, right - left, 11), { ...lip, lead: 4 })
    }
  }
}
