import { type Box, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Room, Run } from "@/src/sim/state"
import type { FurnitureName } from "./index"
import type { Piece } from "./piece"

/** Something in a way that is as high as a door, with its marks at the foot of it. */
export const WAY_ROWS = 3

/** Fills this many of the rows from the floor up with stone, and none above them. */
export const fillWay = (
  { homeX, homeY, length }: Piece,
  { rooms, at }: Run,
  rows: number,
) => {
  const from = Math.round(homeX / CELL - length / 2)
  const row = Math.round(homeY / CELL)
  for (let up = 1; up <= WAY_ROWS; up += 1) {
    const cell = up <= rows ? "solid" : "empty"
    rooms[at].grid[row - up].fill(cell, from, from + length)
  }
}

/** So far it sticks out of the stone, for a blow to meet it. */
const STICKS_OUT = 6

/** Where a blow meets what fills so many rows. */
export const boxOfWay = ({ homeX, homeY, length }: Piece, rows: number) => ({
  left: homeX - (length * CELL) / 2 - STICKS_OUT,
  right: homeX + (length * CELL) / 2 + STICKS_OUT,
  top: homeY - rows * CELL,
  bottom: homeY,
})

/** These fill their way with the first step that somebody is in their room. */
const PLUGS: readonly FurnitureName[] = ["doorman", "hatStack"]

/** Whether something is going to be in the way there: who stands in it would be in stone. */
export const isPlugged = ({ pieces }: Pick<Room, "pieces">, box: Box) =>
  pieces.some(
    (piece) =>
      PLUGS.includes(piece.kind) && overlaps(boxOfWay(piece, WAY_ROWS), box),
  )
