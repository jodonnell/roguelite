import { boxOf, overlaps } from "./body"
import { hurtFoe } from "./hurt"
import type { Run } from "./state"
import { kindOf, natureOf } from "./stepFoes"

/** How fast one that weighs 1 is thrown up. */
const TOSS = 15

/** Lets foes hurt each other, where one of them doesn't look who is in its way. */
export const trampleFoes = (run: Run) => {
  const { foes } = run.rooms[run.at]
  for (const foe of foes) {
    const harm = natureOf(foe).tramples?.(foe)
    if (!harm) continue
    const middle = (harm.box.left + harm.box.right) / 2
    for (const other of foes) {
      // A blow throws it, and it can't be hit again until it is itself.
      if (other === foe || other.stunSteps > 0) continue
      const { box, pieces = [box] } = harm
      if (!pieces.some((piece) => overlaps(piece, boxOf(other)))) continue
      hurtFoe(run, other, harm.damage, other.x < middle ? -1 : 1, {
        push: 1,
      })
      other.vy = Math.min(other.vy, -TOSS / kindOf(other.kind).weight)
    }
  }
}
