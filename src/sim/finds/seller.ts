import { almanacFor } from "@/src/sim/almanac"
import { CELL, cellAt } from "@/src/sim/grid"
import { draw, pick } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import type { Room, Run } from "@/src/sim/state"

/*
 * Auntie Drizzle sells finds from the ribs of a large umbrella, under which it
 * always rains a little. She sits in one of the halls, and keeps it shut over
 * herself until that is won.
 */

/** She is in two castles of so many. */
const ODDS = 3
/** So many cells to each side of her are floor, and so many over it are free. */
const ASIDE = 1
const OVER = 4
const FROM_WALL = 5
const FROM_PROPS = 2.5 * CELL

type Place = Readonly<{ x: number; y: number }>

const isFree = (
  { grid, props, stands }: Room,
  column: number,
  row: number,
): boolean => {
  for (let by = -ASIDE; by <= ASIDE; by += 1) {
    const floor = cellAt(grid, column + by, row)
    if (floor !== "solid" && floor !== "platform") return false
    for (let up = 1; up <= OVER; up += 1) {
      if (cellAt(grid, column + by, row - up) !== "empty") return false
    }
  }
  const x = (column + 0.5) * CELL
  return [...props, ...stands].every(
    (other) => other.y !== row * CELL || Math.abs(other.x - x) >= FROM_PROPS,
  )
}

/** Where there is room for somebody who sits there: the middle of its feet. */
export const placesIn = (room: Room): Place[] =>
  room.grid.flatMap((cells, row) =>
    cells.flatMap((_, column) =>
      column >= FROM_WALL &&
      column < cells.length - FROM_WALL &&
      row > OVER &&
      isFree(room, column, row)
        ? [{ x: (column + 0.5) * CELL, y: row * CELL }]
        : [],
    ),
  )

/** Has her sit down in one of the halls, if she comes to this castle. */
export const placeSeller = (run: Run) => {
  // From numbers of her own, so that a run is as it would be without her.
  const keeper = { random: run.random }
  const { has, isNew } = almanacFor(run.gone, run.part)
  if (!has("custom", "seller")) return
  const isAway = draw(keeper, ODDS) === 0
  if (isAway && !isNew("custom", "seller")) return
  const seats = run.castle.rooms.flatMap(({ template }, room) => {
    const places =
      rooms[template].kind === "hall" ? placesIn(run.rooms[room]) : []
    return places.length > 0 ? [{ room, places }] : []
  })
  if (seats.length === 0) return
  const { room, places } = pick(keeper, seats)
  const place = pick(keeper, places)
  run.finds.seller = { room, ...place, stock: [], sold: 0, openSteps: 0 }
}
