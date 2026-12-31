import { boxOf } from "./body"
import { CELL, cellAt } from "./grid"
import type { Room, Run } from "./state"
import { kindOf } from "./stepFoes"

/*
 * What a Rubric has rubbed out: cells of ledges that one can drop through. Each is
 * written in again after a while, and all of them soon once no Rubric is left.
 */

export type Rubbed = Readonly<{ column: number; row: number }> & {
  /** For how many steps it has been gone. */
  steps: number
}

export const RUBBED_STEPS = 330
/** For so long before it holds again, it is seen to be written in. */
export const WRITING_STEPS = 45
/** Foes that lose their floor see stars for so long. */
const DROPPED_STEPS = 80
/** A ledge over a door stays, or whoever stands there falls out of the room. */
const OVER_DOORS = 3 * CELL

const isKept = (
  { doors, props, pieces }: Room,
  column: number,
  row: number,
) => {
  const x = (column + 0.5) * CELL
  const y = row * CELL
  return (
    doors.some(
      ({ box }) =>
        x > box.left - CELL &&
        x < box.right + CELL &&
        y > box.top - OVER_DOORS &&
        y < box.bottom + CELL,
    ) ||
    // What stands on it would hang in the air.
    [...props, ...pieces].some(
      (one) => one.y === y && Math.abs(one.x - x) < CELL,
    )
  )
}

/** Whether a cell can be rubbed out. */
export const canRub = (room: Room, column: number, row: number) =>
  cellAt(room.grid, column, row) === "platform" && !isKept(room, column, row)

/** Rubs out a cell, if it can be. All foes on it but this one drop. */
export const rubOut = (run: Run, column: number, row: number, by: number) => {
  const room = run.rooms[run.at]
  if (!canRub(room, column, row)) return
  room.grid[row][column] = "empty"
  room.rubbed = [...(room.rubbed ?? []), { column, row, steps: 0 }]
  const x = (column + 0.5) * CELL
  const y = row * CELL
  run.events.push({ type: "antic", foe: "rubric", what: "rubs", x, y })
  for (const foe of room.foes) {
    const { left, right, bottom } = boxOf(foe)
    const { flies, isBoss } = kindOf(foe.kind)
    if (foe.id === by || flies || isBoss || bottom !== y) continue
    if (right > column * CELL && left < (column + 1) * CELL)
      foe.dazedSteps = Math.max(foe.dazedSteps, DROPPED_STEPS)
  }
}

export const stepRubbed = (run: Run) => {
  const room = run.rooms[run.at]
  const { rubbed, foes, grid } = room
  if (!rubbed?.length) return
  const isOver = foes.every(({ kind }) => kind !== "rubric")
  for (const one of rubbed) {
    one.steps += 1
    if (isOver) one.steps = Math.max(one.steps, RUBBED_STEPS - WRITING_STEPS)
    if (one.steps >= RUBBED_STEPS) grid[one.row][one.column] = "platform"
  }
  room.rubbed = rubbed.filter(({ steps }) => steps < RUBBED_STEPS)
}
