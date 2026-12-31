import type { Box } from "@/src/sim/body"
import type { Cell } from "@/src/sim/grid"
import { CELL } from "@/src/sim/grid"
import { around, farOf, type Trap, type TrapKind, turnTo } from "./trap"

const IDLE_STEPS = 80
const WINDUP_STEPS = 60
/** After a blow there is still time to change places. */
const HASTE_STEPS = 46
const GONE_STEPS = 84
const REST_STEPS = 30
/** How many cells long a pane is, and how many kinds there are. */
export const PANE = 3
const KINDS = 2
const BELL = { half: 48, high: 54 }

/** Whether the panes of this kind are there now. */
const isThere = ({ mood, at }: Trap, kind: number) =>
  mood !== "strike" || kind !== at

const layPanes = (
  { plan: { column, row, columns } }: Trap,
  grid: Cell[][],
  isLaid: (kind: number) => boolean,
) => {
  for (let i = 0; i < columns; i += 1) {
    const kind = Math.floor(i / PANE) % KINDS
    grid[row][column + i] = isLaid(kind) ? "leaf" : "empty"
  }
}

/**
 * A floor of panes in two colors, over a pit. The bell above it is lit in one of them,
 * and when it tolls, all of that color are gone for a while. A blow on the bell
 * changes its mind. Foes that fall are thrown up again. `at` is the color that goes.
 */
export const tolledfloor: TrapKind = {
  name: "Tolled Floor",
  damage: 12,
  foeDamage: 26,
  windup: WINDUP_STEPS,
  again: 40,
  tosses: 25,
  act(trap, run) {
    const { mood, moodSteps } = trap
    switch (mood) {
      case "idle":
        if (moodSteps >= IDLE_STEPS) turnTo(trap, run, "windup")
        break
      case "windup":
        if (moodSteps >= WINDUP_STEPS) turnTo(trap, run, "strike")
        break
      case "strike":
        if (moodSteps >= GONE_STEPS) turnTo(trap, run, "rest")
        break
      case "rest":
        if (moodSteps < REST_STEPS) break
        trap.at = trap.wasAt = (trap.at + 1) % KINDS
        turnTo(trap, run, "idle")
        break
    }
  },
  /** The bottom of the pit. The spikes there are for the hero. */
  harms: ({ box }) => [{ ...box, top: box.bottom - CELL, spares: "hero" }],
  handles(trap): Box[] {
    const { x, y } = farOf(trap)
    return [around(x, y, BELL.half, BELL.high)]
  },
  onBlow(trap, run) {
    if (trap.mood !== "idle" && trap.mood !== "windup") return true
    trap.at = trap.wasAt = (trap.at + 1) % KINDS
    turnTo(trap, run, "windup", WINDUP_STEPS - HASTE_STEPS)
    return true
  },
  lay: (trap, grid) => layPanes(trap, grid, (kind) => isThere(trap, kind)),
  states: (trap) =>
    [0, 1].map(
      (gone) => (grid) => layPanes(trap, grid, (kind) => kind !== gone),
    ),
}
