import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { offerSpell } from "@/src/sim/lecterns"
import { offerWeapon } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"

/** How far from the hero things are put, from the nearest place to the last. */
const AWAY = [4, 8, 12, 16].map((cells) => cells * CELL)
/** So many cells over it are free, so that it is seen. */
const CELLS_OVER = 3

/** Whether one can walk there: nothing is in the way, and there is a floor. */
const canWalk = (grid: Grid, y: number, from: number, to: number) => {
  const [left, right] = [from, to]
    .sort((a, b) => a - b)
    .map((x) => Math.floor(x / CELL))
  const row = Math.round(y / CELL)
  for (let column = left; column <= right; column += 1) {
    if (cellAt(grid, column, row - 1) !== "empty") return false
    if (cellAt(grid, column, row) === "empty") return false
  }
  return true
}

const isOpen = (grid: Grid, y: number, x: number) =>
  Array.from({ length: CELLS_OVER }, (_, i) =>
    cellAt(grid, Math.floor(x / CELL), Math.round(y / CELL) - 1 - i),
  ).every((cell) => cell === "empty")

/** What the family has put out from the attic, where a run begins. */
export const openAttic = (run: Run) => {
  const { stats, castle, hero } = run
  const { x, y } = hero
  const at = castle.start
  // It is seen as one comes in, and nobody has to be told.
  const events = [...run.events]
  const { grid } = run.rooms[at]
  // Whatever the room, there is more of it on the other side.
  const way = x < (grid[0].length * CELL) / 2 ? 1 : -1
  const places = AWAY.flatMap((far) => [x + way * far, x - way * far]).filter(
    (place) => canWalk(grid, y, x, place) && isOpen(grid, y, place),
  )
  // Where there is no more floor, it is put as near as there is room.
  const placeOf = (i: number) => ({ x: places[i] ?? x + way * AWAY[0], y })
  for (let i = 0; i < stats.atticWeapons; i += 1) {
    offerWeapon(run, at, placeOf(i))
  }
  if (stats.atticSpell) offerSpell(run, at, placeOf(stats.atticWeapons))
  run.events = events
}
