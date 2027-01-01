import { type Body } from "./body"
import { CELL, cellAt, type Grid, hasSpikes, isThin } from "./grid"
import { isWon } from "./room"
import type { Run } from "./state"

/*
 * Spikes are one more foe of a room. When the last of the others has fallen, they
 * fold away. Until then, what falls among them hops out again, so that nobody has to
 * go in for it.
 */

/** Folds the spikes of a room away once it is won. Those that nobody guards stay. */
export const foldSpikes = (run: Run) => {
  const room = run.rooms[run.at]
  const { spikes, grid, lostFoes, isHigh } = room
  // Nobody has filled up the air between two roofs yet.
  if (isHigh) return
  if (spikes.length === 0 || lostFoes === 0 || !isWon(room)) return
  for (const { column, row } of spikes) grid[row][column] = "empty"
  room.spikes = []
  const { x, y } = room.fallen.at(-1) ?? run.hero
  run.events.push({ type: "spikesFold", x, y })
}

/** Loot gets this high over the edge that it hops out over. */
const OVER_EDGE = 70
/** Walls that are higher than this keep it in. */
const HIGHEST = 4

/** The nearest firm ground to one side of spikes, in cells from there. */
const groundBeside = (
  grid: Grid,
  column: number,
  row: number,
  way: 1 | -1,
): { aside: number; up: number } | null => {
  let up = 0
  for (let aside = 1; aside < grid[0].length; aside += 1) {
    const at = column + way * aside
    if (at < 0 || at >= grid[0].length) return null
    // Over its top a room goes on, so a wall that gets there has no end.
    while (up <= HIGHEST && cellAt(grid, at, row - up) === "solid") up += 1
    if (up > HIGHEST) return null
    const cell = cellAt(grid, at, row - up)
    const under = cellAt(grid, at, row - up + 1)
    if (cell === "spikes") continue
    return under === "solid" || isThin(under)
      ? { aside: way * aside, up }
      : null
  }
  return null
}

type Hopper = Body & { over: { x: number; y: number } | null }

/**
 * Has something that lies among spikes jump to the nearest ground beside them. Tells
 * whether it is stuck there, as there is none that it gets to.
 */
export const hopOut = (body: Hopper, grid: Grid, gravity: number): boolean => {
  if (!body.isGrounded || !hasSpikes(grid, body.x, body.x, body.y - 1))
    return false
  const column = Math.floor(body.x / CELL)
  const row = Math.floor((body.y - 1) / CELL)
  const [nearest] = ([1, -1] as const)
    .flatMap((way) => groundBeside(grid, column, row, way) ?? [])
    .toSorted((a, b) => Math.abs(a.aside) - Math.abs(b.aside))
  if (!nearest) return true
  const rise = nearest.up * CELL
  body.vx = 0
  body.vy = -Math.sqrt(2 * gravity * (rise + OVER_EDGE))
  // It goes straight up at first, or it would run into the wall.
  const x = (column + nearest.aside + 0.5) * CELL
  body.over = { x, y: body.y - rise - 1 }
  return false
}

/** Sends it to the side as soon as it is higher than the edge. */
export const goOverEdge = (body: Hopper, gravity: number) => {
  if (!body.over || body.y > body.over.y) return
  const steps = Math.max(1, (-2 * body.vy) / gravity)
  body.vx = (body.over.x - body.x) / steps
  body.over = null
}
