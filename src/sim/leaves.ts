import { boxOf } from "./body"
import { CELL, type Grid } from "./grid"
import type { Room, Run } from "./state"

/**
 * A loose page of a giant book, which is a platform for a moment only: it gives
 * way under a hero that has stood on it, and comes back after a while.
 */
export type Leaf = {
  /** The first of its cells, and how many there are. */
  column: number
  row: number
  length: number
  state: "whole" | "giving" | "gone"
  /** For how many steps it has been so. */
  steps: number
}

/** From the first touch until it tears: time to think, but not for long. */
const GIVING_STEPS = 40
export const GONE_STEPS = 150

/** The leaves of a room: one for each row of them without a gap. */
export const findLeaves = (grid: Grid): Leaf[] => {
  const leaves: Leaf[] = []
  grid.forEach((cells, row) =>
    cells.forEach((cell, column) => {
      if (cell !== "leaf") return
      const last = leaves.at(-1)
      if (last?.row === row && last.column + last.length === column) {
        last.length += 1
      } else {
        leaves.push({ column, row, length: 1, state: "whole", steps: 0 })
      }
    }),
  )
  return leaves
}

const setState = (room: Room, leaf: Leaf, state: Leaf["state"]) => {
  leaf.state = state
  leaf.steps = 0
  const cell = state === "gone" ? "empty" : "leaf"
  room.grid[leaf.row].fill(cell, leaf.column, leaf.column + leaf.length)
}

const isStoodOn = ({ hero }: Run, { column, row, length }: Leaf) => {
  const { left, right, bottom } = boxOf(hero)
  return (
    // What springs up from where it lands is in the air again already.
    (hero.isGrounded || hero.hasSlammed) &&
    bottom === row * CELL &&
    right > column * CELL &&
    left < (column + length) * CELL
  )
}

export const stepLeaves = (run: Run) => {
  const room = run.rooms[run.at]
  for (const leaf of room.leaves) {
    leaf.steps += 1
    const x = (leaf.column + leaf.length / 2) * CELL
    const y = leaf.row * CELL
    const { length } = leaf
    if (leaf.state === "whole" && isStoodOn(run, leaf)) {
      setState(room, leaf, "giving")
      run.events.push({ type: "rustle", x, y, length })
    }
    if (leaf.state === "giving") {
      const isPierced = run.hero.hasSlammed && isStoodOn(run, leaf)
      if (leaf.steps < GIVING_STEPS && !isPierced) continue
      setState(room, leaf, "gone")
      run.events.push({ type: "tear", x, y, length })
    } else if (leaf.state === "gone" && leaf.steps >= GONE_STEPS) {
      setState(room, leaf, "whole")
    }
  }
}
