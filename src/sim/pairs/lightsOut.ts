import { isLedgeAhead } from "@/src/sim/body"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { DARK_REACH, goOut, LEVEL, WINDUP_STEPS } from "@/src/sim/foes/lumbago"
import { SWEEP_SPEED } from "@/src/sim/foes/overdue"
import { CELL, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { bothTo, daze, drawBack, type Pair, swoopThere } from "./pair"

const WITHIN = 14 * CELL
/** She waits so far beside the lamp, out of its light, and there is air all the way. */
const ASIDE = 6 * CELL
const THERE_SPEED = 12
/** So long after the dark she comes: time to see her, and to jump. */
const HOLD_STEPS = 30
const SWEEP_STEPS = Math.ceil((ASIDE * 2) / SWEEP_SPEED)
const DAZED_STEPS = 60

const isFree = ({ rooms, at }: Run, { x, y, height }: Foe, way: number) => {
  for (let far = 0; far <= ASIDE + CELL; far += CELL / 2) {
    if (isStoneAt(rooms[at].grid, x + way * far, y - height / 2)) return false
  }
  return true
}

/** The side on which she has room, and rather the one where she is. */
const sideOf = (lamp: Foe, { x }: Foe, run: Run) => {
  const near = x < lamp.x ? -1 : 1
  return [near, -near].find((way) => isFree(run, lamp, way))
}

/**
 * The old lamp lets it get dark, and the ghost of the librarian waits beside its light:
 * that is where everybody is who doesn't want to stub a toe. Be there, and jump as she
 * comes, or give one of them a push before.
 */
export const lightsOut: Pair = {
  name: "Lights Out",
  leads: ["lumbago"],
  mates: ["overdue"],
  fits({ lead, mate }, run) {
    const { hero, rooms, at } = run
    return (
      lead.isGrounded &&
      !isLedgeAhead(lead, rooms[at].grid, lead.facing) &&
      Math.hypot(lead.x - mate.x, lead.y - mate.y) < WITHIN &&
      Math.abs(hero.x - lead.x) < DARK_REACH &&
      Math.abs(hero.y - lead.y) < LEVEL &&
      sideOf(lead, mate, run) !== undefined
    )
  },
  act(team, run, beat) {
    const { lead: lamp, mate: ghost } = team
    lamp.vx = 0
    if (beat === 0) {
      if (lamp.mood === "idle") {
        bothTo(team, "windup")
        ghost.aimX = sideOf(lamp, ghost, run) ?? 1
      }
      if (lamp.mood === "windup") {
        const place = { x: lamp.x + ghost.aimX * ASIDE, y: lamp.y - 4 }
        swoopThere(ghost, place, THERE_SPEED, run.rooms[run.at].grid)
        ghost.facing = ghost.aimX > 0 ? -1 : 1
        if (lamp.moodSteps >= WINDUP_STEPS) setMood(lamp, "strike")
        return "on"
      }
      goOut(lamp, run)
      // From here on it is her turn to warn.
      setMood(ghost, "windup")
      return "next"
    }
    if (ghost.mood === "windup") {
      drawBack(ghost, lamp.y - 4)
      if (ghost.moodSteps >= HOLD_STEPS) setMood(ghost, "strike")
      return "on"
    }
    ghost.vx = ghost.facing * SWEEP_SPEED
    ghost.vy = 0
    const isStopped = ghost.hitWall && ghost.moodSteps > 1
    if (!isStopped && ghost.moodSteps < SWEEP_STEPS) return "on"
    daze(ghost, DAZED_STEPS)
    setMood(lamp, "rest")
    return "done"
  },
}
