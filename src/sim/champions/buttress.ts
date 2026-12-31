import { isLedgeAhead } from "@/src/sim/body"
import type { Champion } from "./champion"

const RAMS = 3
const RAM_SPEED = 14
/** It gives up after so long, on a floor without an end. */
const RAM_STEPS = 62
const TURNED_AT = 14

/**
 * It rams to the end of its floor, turns there, and comes back. Whoever jumped over
 * it has to do so again. Then it is dazed for long.
 */
export const buttress: Champion = {
  name: "Old Cornerstone",
  greeting: "I carry this castle. Alone. Every day.",
  size: 1.4,
  crown: 24,
  health: 2.2,
  chances: 2,
  gold: 50,
  trick: {
    windupSteps: 48,
    againSteps: 30,
    restSteps: 120,
    prepare(foe, _, left) {
      foe.vx *= 0.8
      if (foe.reign?.beat && left === TURNED_AT) {
        foe.facing = foe.facing > 0 ? -1 : 1
      }
    },
    strike(foe, run) {
      const { grid } = run.rooms[run.at]
      foe.vx = foe.facing * RAM_SPEED
      const isStopped =
        (foe.hitWall && foe.moodSteps > 1) ||
        isLedgeAhead(foe, grid, foe.facing)
      if (!isStopped && foe.moodSteps < RAM_STEPS) return "on"
      if (isStopped) {
        foe.vx = 0
        run.events.push({ type: "thud", x: foe.x, y: foe.y })
      }
      return (foe.reign?.beat ?? 0) >= RAMS - 1 ? "done" : "again"
    },
  },
}
