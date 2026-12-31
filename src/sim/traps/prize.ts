import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { around, tell, type Trap } from "./trap"

/** What is in it: a little more than in a chest, as nobody else gets up there. */
const GOLD = 60
const HALF = 44

export const prizeOf = ({ plan: { prize } }: Pick<Trap, "plan">) =>
  prize ? { x: (prize[0] + 0.5) * CELL, y: (prize[1] + 0.5) * CELL } : null

/** Whoever flies by just takes it along. No weapon gets it down. */
export const catchPrize = (trap: Trap, run: Run) => {
  const place = prizeOf(trap)
  if (!place || trap.isSpent) return
  const { x, y } = place
  if (!overlaps(around(x, y, HALF), boxOf(run.hero))) return
  trap.isSpent = true
  spillGold(run, GOLD, x, y)
  tell(trap, run, "prize", place)
}
