import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Foe } from "./foe"

/** On floors that are this much apart two don't meet. */
const SAME_FLOOR = 30

/**
 * Who walks to and fro turns back at another, so that no two stand in each other. The
 * tiny ones that lie about in heaps are in nobody's way, and who is between two others
 * goes on.
 */
export const turnBackAtOthers = (foe: Foe, run: Run) => {
  const touches = (way: number) =>
    run.rooms[run.at].foes.some((other) => {
      const { swarm, flies } = kindOf(other.kind)
      const far = (other.x - foe.x) * way
      return (
        other !== foe &&
        !swarm &&
        !flies &&
        Math.abs(other.y - foe.y) < SAME_FLOOR &&
        far >= 0 &&
        far < (foe.width + other.width) / 2
      )
    })
  if (touches(foe.facing) && !touches(-foe.facing))
    foe.facing = foe.facing > 0 ? -1 : 1
}
