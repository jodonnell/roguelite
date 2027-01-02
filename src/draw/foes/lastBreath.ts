import { CELL, cellAt, type Grid, isStoneAt, isThin } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"

/*
 * The last that a lord does before it falls apart. The rules are done with it by then, so
 * what is drawn is a stand-in, which rests from an attack with the name "ends". Its poses
 * are those of "rest ends".
 */

const ENDS = "ends"
export const isEnding = ({ attack }: Foe) => attack === ENDS

/** Whoever stands in for one goes on from where that was. */
const standsFor = new WeakMap<Foe, Foe>()
/** Who it was, for all that is remembered of it from step to step. */
export const selfOf = (foe: Foe): Foe => standsFor.get(foe) ?? foe

const FALLS = 1.1
/** It goes down by so much at a time, and so never through a floor. */
const A_BIT = CELL / 4
const isOnFloor = (grid: Grid, { x, y }: Foe) => {
  const under = cellAt(grid, Math.floor(x / CELL), Math.floor((y + 1) / CELL))
  return isStoneAt(grid, x, y + 1) || (isThin(under) && (y + 1) % CELL < A_BIT)
}

/** Its stand-in, and how that goes on by a step. */
export const breatheLast = (foe: Foe) => {
  const last: Foe = {
    ...foe,
    attack: ENDS,
    mood: "rest",
    moodSteps: 0,
    heldSteps: 0,
    vx: 0,
    vy: 0,
  }
  standsFor.set(last, foe)
  return {
    last,
    step(grid: Grid) {
      last.moodSteps += 1
      last.wasX = last.x
      last.wasY = last.y
      if (last.isGrounded) return
      last.vy += FALLS
      for (let left = last.vy; left > 0; left -= A_BIT) {
        last.isGrounded = isOnFloor(grid, last)
        if (last.isGrounded) {
          last.y = Math.floor((last.y + 1) / CELL) * CELL
          return
        }
        last.y += Math.min(left, A_BIT)
      }
    },
  }
}
