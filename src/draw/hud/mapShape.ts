import type { Screen } from "@/src/sim/rooms/template"

/*
 * The shape of a room on the map, in boxes: one for each of its screens, and what is
 * between those. An L keeps its corner, and a ring its hole.
 */

/** A screen on the map, and how far it is from one to the next. */
export const CELL = { width: 44, height: 30 }
export const STEP = { x: 64, y: 50 }
const GAP = { x: STEP.x - CELL.width, y: STEP.y - CELL.height }

export type Pane = Readonly<{
  x: number
  y: number
  width: number
  height: number
}>

/** Where a screen of the castle goes, by its place among all of them. */
export const cornerOf = ({ column, row }: Screen) => ({
  x: column * STEP.x,
  y: row * STEP.y,
})

const isIn = (screens: readonly Screen[], column: number, row: number) =>
  screens.some((one) => one.column === column && one.row === row)

/** All of a room, as boxes that touch. Each screen goes on to the right and down. */
export const panesOf = (screens: readonly Screen[]): Pane[] =>
  screens.flatMap((screen) => {
    const { column, row } = screen
    const { x, y } = cornerOf(screen)
    const { width, height } = CELL
    const right = isIn(screens, column + 1, row)
    const down = isIn(screens, column, row + 1)
    const isBlock = right && down && isIn(screens, column + 1, row + 1)
    return [
      { x, y, width: width + (right ? GAP.x : 0), height },
      ...(down
        ? [
            {
              x,
              y: y + height,
              width: width + (isBlock ? GAP.x : 0),
              height: GAP.y,
            },
          ]
        : []),
    ]
  })

/** The same, but each box is a whole pane of glass where that is a plain one. */
export const glassOf = (screens: readonly Screen[]): Pane[] => {
  const left = [...panesOf(screens)]
  const all: Pane[] = []
  for (let pane = left.shift(); pane; pane = left.shift()) {
    const { x, y, width, height } = pane
    // What is between two storeys belongs to the one above or below that is as wide.
    const beside = left.findIndex(
      (one) =>
        height === CELL.height &&
        one.height === GAP.y &&
        one.x === x &&
        one.width === width &&
        (one.y === y + height || one.y + one.height === y),
    )
    if (beside < 0) {
      all.push(pane)
      continue
    }
    const [other] = left.splice(beside, 1)
    const top = Math.min(y, other.y)
    all.push({ x, y: top, width, height: height + other.height })
  }
  return all
}

/** The edge of a room, this wide, within it. */
export const rimOf = (screens: readonly Screen[], wide: number): Pane[] => {
  const all: Pane[] = []
  for (const screen of screens) {
    const { column, row } = screen
    const { x, y } = cornerOf(screen)
    const { width, height } = CELL
    const on = (right: number, down: number) =>
      isIn(screens, column + right, row + down)
    for (const way of [-1, 1]) {
      const edge = {
        x: way < 0 ? x : x + width - wide,
        y: way < 0 ? y : y + height - wide,
      }
      if (!on(way, 0)) all.push({ x: edge.x, y, width: wide, height })
      if (!on(0, way)) all.push({ x, y: edge.y, width, height: wide })
      // On to the next screen, unless there are some above or below both as well.
      if (on(1, 0) && !(on(0, way) && on(1, way)))
        all.push({ x: x + width, y: edge.y, width: GAP.x, height: wide })
      if (on(0, 1) && !(on(way, 0) && on(way, 1)))
        all.push({ x: edge.x, y: y + height, width: wide, height: GAP.y })
      // The inner corner of an L
      for (const down of [-1, 1]) {
        if (!on(way, 0) || !on(0, down) || on(way, down)) continue
        const corner = down < 0 ? y : y + height - wide
        all.push({ x: edge.x, y: corner, width: wide, height: wide })
      }
    }
  }
  return all
}
