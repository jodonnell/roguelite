import { CELL } from "@/src/sim/grid"
import { tellOf, type Trinket } from "./trinket"

const SPEED = 38
const PULL_STEPS = 34

/**
 * It holds on to the first thing that it gets to, a foe, a wall or the edge over the
 * magpie, and pulls the magpie there.
 */
export const ribbon: Trinket = {
  name: "Ribbon",
  speed: SPEED,
  gravity: 0,
  size: 36,
  damage: 5,
  lasts: 24,
  hooksEdges: true,
  meets(run, things, one, what) {
    const at = { x: one.x, y: one.y - one.height / 2 }
    if (what === "nothing") {
      // It is rolled up again.
      tellOf(run, "caught", 0, at)
      things.returned.push(one)
      return false
    }
    const { height } = run.hero
    things.pull = {
      foe: typeof what === "object" ? what.foe.id : null,
      x: at.x,
      // Over an edge, its feet get to stand on it.
      y:
        what === "edge"
          ? Math.floor(at.y / CELL) * CELL - height / 2 - 6
          : at.y,
      steps: PULL_STEPS,
    }
    tellOf(run, "ribbon", 0.15, at)
    return false
  },
}
