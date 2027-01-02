/*
 * Most sheets of a room are full of holes, or hide all that is behind them. Nobody sees
 * what is painted there, but a weak graphics card takes as long for it as for the rest.
 * So it is noted here in which parts of a piece there is something to paint at all.
 */

/** Left, top, right and bottom of one part after the other, from 0 to 1. */
export type Parts = Float32Array<ArrayBuffer>
export const WHOLE: Parts = new Float32Array([0, 0, 1, 1])

export type Cover = Readonly<{
  /** Where there is anything of it. */
  there: Parts
  /** Where something behind it can be seen. */
  open: Parts
}>

/** A piece is looked at in so many cells each way. */
const COLUMNS = 32
const ROWS = 18
/** From here on, nothing is seen through a pixel: see `shade.ts`. */
const SOLID = 127
/** Up to here, nothing is seen of it. */
const NOTHING = 1

/** Joins cells to as few boxes as is easy. */
const boxesOf = (isIn: (column: number, row: number) => boolean): Parts => {
  const boxes: [number, number, number, number][] = []
  for (let row = 0; row < ROWS; row += 1) {
    for (let from = 0; from < COLUMNS; from += 1) {
      if (!isIn(from, row)) continue
      let to = from + 1
      while (to < COLUMNS && isIn(to, row)) to += 1
      const above = boxes.find(
        ([left, , right, bottom]) =>
          left === from && right === to && bottom === row,
      )
      if (above) above[3] = row + 1
      else boxes.push([from, row, to, row + 1])
      from = to
    }
  }
  return Float32Array.from(
    boxes.flatMap(([left, top, right, bottom]) => [
      left / COLUMNS,
      top / ROWS,
      right / COLUMNS,
      bottom / ROWS,
    ]),
  )
}

/** Looks through the glass of a piece, four bytes to a pixel. */
export const coverOf = (
  glass: Uint8Array,
  width: number,
  height: number,
): Cover => {
  const least = new Uint8Array(COLUMNS * ROWS).fill(255)
  const most = new Uint8Array(COLUMNS * ROWS)
  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      const cell = row * COLUMNS + column
      // At its edge, pixels are mixed with those next to them.
      const right = Math.min(
        width,
        Math.ceil(((column + 1) * width) / COLUMNS) + 1,
      )
      const bottom = Math.min(
        height,
        Math.ceil(((row + 1) * height) / ROWS) + 1,
      )
      const left = Math.max(0, Math.floor((column * width) / COLUMNS) - 1)
      const top = Math.max(0, Math.floor((row * height) / ROWS) - 1)
      for (let y = top; y < bottom; y += 1) {
        for (let x = left; x < right; x += 1) {
          const there = glass[(y * width + x) * 4 + 3]
          if (there < least[cell]) least[cell] = there
          if (there > most[cell]) most[cell] = there
        }
      }
    }
  }
  return {
    there: boxesOf((x, y) => most[y * COLUMNS + x] > NOTHING),
    open: boxesOf((x, y) => least[y * COLUMNS + x] < SOLID),
  }
}
