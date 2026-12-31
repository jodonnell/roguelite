import { CELL, cellAt } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"

/*
 * Runs through the Run-On Sentence, as somebody who knows it: over each gap and up each
 * step, on the low way, or on the high one with its chest.
 */

export const chase = ({ way = 1, isBold = false, waits = 0 }) => {
  let held = 0
  return (at: number, { hero, rooms, at: here }: Run): Partial<Input> => {
    const { grid, props, traps } = rooms[here]
    // It has outrun the ink, and looks back.
    if (traps.some(({ isSpent }) => isSpent)) return {}
    const column = Math.floor((hero.x + way * 46) / CELL)
    const row = Math.floor((hero.y + 1) / CELL)
    if (at < waits) return {}
    const chest = props.find(({ kind }) => kind === "chest")
    if (isBold && chest && hero.isGrounded) {
      const isAt = Math.abs(hero.x - chest.x) < 110 && hero.y === chest.y
      if (isAt) return { attack: at % 12 < 3 }
    }
    const isOpen = cellAt(grid, column, row) === "empty"
    const isStep =
      cellAt(grid, column, row - 1) === "solid" ||
      cellAt(grid, Math.floor((hero.x + way * 90) / CELL), row - 1) === "solid"
    if (hero.isGrounded && (isOpen || isStep)) held = isBold || isStep ? 30 : 13
    else held = Math.max(0, held - 1)
    return { right: way > 0, left: way < 0, jump: held > 0 }
  }
}
