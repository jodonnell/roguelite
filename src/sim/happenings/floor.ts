import { CELL, cellAt } from "@/src/sim/grid"
import { isInFullSight } from "@/src/sim/sight"
import { isInRoom, placesIn, thingsIn } from "@/src/sim/stands"
import type { Room, Run } from "@/src/sim/state"
import type { Floor } from "./happening"

/** So many cells are free over it. */
const CELLS_OVER = 3
/** It begins and ends this far from a wall or a door, and is no longer than this. */
const FROM_EDGE = 2
const MOST_CELLS = 24
/** Its middle is this far ahead of the hero, if it can be, and never on it. */
const AHEAD = 340
const LEAST_AWAY = 150
/** Other floors than the hero's own are worth it only if they are much better. */
const PER_FLOOR = 3
/** What lies about can still be taken: nobody stands on it. */
const CLEAR = 1.5 * CELL

type Stretch = Readonly<{ row: number; from: number; to: number }>

/** All even pieces of floor, from cell to cell. */
const stretchesIn = (room: Room): Stretch[] => {
  const { grid } = room
  const found: Stretch[] = []
  const isFloor = (column: number, row: number) => {
    const cell = cellAt(grid, column, row)
    if (cell !== "solid" && cell !== "platform") return false
    if (!isInRoom(room, column, row)) return false
    for (let up = 1; up <= CELLS_OVER; up += 1) {
      if (cellAt(grid, column, row - up) !== "empty") return false
    }
    return true
  }
  for (let row = CELLS_OVER; row < grid.length; row += 1) {
    let from = FROM_EDGE
    const last = grid[row].length - FROM_EDGE
    for (let column = FROM_EDGE; column <= last; column += 1) {
      if (column < last && isFloor(column, row)) continue
      if (column > from) found.push({ row, from, to: column })
      from = column + 1
    }
  }
  return found
}

/** Where nothing is in the way of who comes, or would be covered by it. */
const freeIn = (run: Run) => {
  const { at, finds, folk, gear } = run
  const room = run.rooms[at]
  const lying = [
    ...room.lecterns,
    ...room.stands,
    ...finds.bundles.filter((one) => one.room === at),
    ...folk.guests.filter((one) => one.room === at),
    ...gear.lying.filter((one) => one.room === at),
    ...(finds.seller?.room === at ? [finds.seller] : []),
  ]
  return placesIn(room, thingsIn(run, at)).filter(({ x, y }) =>
    lying.every(
      (one) => Math.abs(one.x - x) > CLEAR || Math.abs(one.y - y) > CELL,
    ),
  )
}

/** The best floor in sight that is this many cells long, if there is one. */
export const floorFor = (run: Run, needs: number): Floor | null => {
  const { hero } = run
  const room = run.rooms[run.at]
  const ahead = hero.x + hero.facing * AHEAD
  const long = stretchesIn(room).filter(({ from, to }) => to - from >= needs)
  if (long.length === 0) return null
  const costOf = ({ x, y }: { x: number; y: number }) =>
    Math.abs(x - ahead) + Math.abs(y - hero.y) * PER_FLOOR
  const [best] = freeIn(run)
    .flatMap(({ x, y }) => {
      const column = Math.floor(x / CELL)
      const on = long.find(
        ({ row, from, to }) =>
          row * CELL === y &&
          column >= from + needs * 0.3 &&
          column < to - needs * 0.3,
      )
      const isClose = y === hero.y && Math.abs(x - hero.x) < LEAST_AWAY
      return on && !isClose && isInFullSight({ x, y }, run)
        ? [{ x, y, on }]
        : []
    })
    .sort((a, b) => costOf(a) - costOf(b))
  if (!best) return null
  const { x, y, on } = best
  const half = (MOST_CELLS / 2) * CELL
  return {
    x,
    y,
    left: Math.max(on.from * CELL, x - half),
    right: Math.min(on.to * CELL, x + half),
  }
}
