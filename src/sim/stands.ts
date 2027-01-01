import { type Box, overlaps } from "./body"
import { allFurniture } from "./furniture"
import type { FurnitureKind } from "./furniture/piece"
import { CELL, cellAt } from "./grid"
import { isSameScreen, screenAt } from "./rooms/template"
import type { Room, Run } from "./state"
import { isOnThreshold } from "./threshold"

/* Where something can be put down in a room, so that it is seen and can be walked to. */

type Place = Readonly<{ x: number; y: number }>

/** So many cells are free over it, and it is this far from the walls. */
const CELLS_OVER = 3
const FROM_WALL = 4

/** How much room it takes, with the light around it. */
const WIDTH = 1.5 * CELL
const HEIGHT = 2 * CELL

/** All in a room that can be struck or stood on, and so has to be seen. */
export const thingsIn = (run: Run, at: number): Box[] =>
  run.rooms[at].pieces.flatMap((piece) => {
    const kind: FurnitureKind = allFurniture()[piece.kind]
    // As if the hero were there: it may look around in the room that this is.
    const there = { ...run, at }
    return [
      ...(kind.boxes?.(piece, there) ?? []),
      ...(kind.ledges?.(piece, there) ?? []).map(({ left, right, y }) => ({
        left,
        right,
        top: y - CELL / 2,
        bottom: y + CELL,
      })),
    ]
  })

const canStand = (
  { grid, props }: Room,
  things: readonly Box[],
  column: number,
  row: number,
) => {
  const cell = cellAt(grid, column, row)
  if (cell !== "solid" && cell !== "platform") return false
  for (let up = 1; up <= CELLS_OVER; up += 1) {
    if (cellAt(grid, column, row - up) !== "empty") return false
  }
  const x = (column + 0.5) * CELL
  const y = row * CELL
  const place = {
    left: x - WIDTH / 2,
    right: x + WIDTH / 2,
    top: y - HEIGHT,
    bottom: y,
  }
  if (things.some((thing) => overlaps(place, thing))) return false
  return !props.some(
    (other) => other.y === y && Math.abs(other.x - x) < 1.5 * CELL,
  )
}

/** Not in the doorway beyond a door, where a part of the room isn't there. */
export const isInRoom = ({ screens }: Room, column: number, row: number) =>
  screens.some((screen) =>
    isSameScreen(screen, screenAt(column * CELL, row * CELL)),
  )

/** The middle of each cell, this far from the walls, on which something fits. */
export const spotsIn = (
  room: Room,
  fromWall: number,
  fits: (column: number, row: number) => boolean,
): Place[] =>
  room.grid.flatMap((cells, row) =>
    cells.flatMap((_, column) => {
      const spot = { x: (column + 0.5) * CELL, y: row * CELL }
      const isInside = column >= fromWall && column < cells.length - fromWall
      return isInside && fits(column, row) && !isOnThreshold(room, spot)
        ? [spot]
        : []
    }),
  )

/** All floors on which something can be put down, clear of all these things. */
export const placesIn = (room: Room, things: readonly Box[] = []): Place[] =>
  spotsIn(
    room,
    FROM_WALL,
    (column, row) =>
      isInRoom(room, column, row) && canStand(room, things, column, row),
  )
