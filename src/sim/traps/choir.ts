import { colorRoom } from "@/src/sim/color"
import type { Box } from "@/src/sim/body"
import { scatterGold, spillCake } from "@/src/sim/loot"
import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { around, BELLS, tell, type Trap, type TrapKind, turnTo } from "./trap"

const WINDUP_STEPS = 52
const SCREAM_STEPS = 12
const REST_STEPS = 40
/** How far a scream gets, and how large a bell is. */
export const SCREAM = 150
const BELL = { half: 36, high: 42 }
/** Some hang higher than others, as a part of the room there is. */
const HANGS = [0.35, 0.8, 0, 0.6]
/** What is in the bells, for who has them sing. */
const PRIZE = 120
const NOBODY = -1

/** The middle of a bell. */
export const bellAt = ({ box }: Pick<Trap, "box">, bell: number) => ({
  x: box.left + ((bell + 0.5) / BELLS) * (box.right - box.left),
  y:
    box.top +
    SCREAM +
    HANGS[bell] * Math.max(0, box.bottom - box.top - 2 * SCREAM),
})

/** The bells in an order of their own in each castle. */
const shuffle = (run: Run) => {
  const left = Array.from({ length: BELLS }, (_, i) => i)
  return Array.from(
    { length: BELLS },
    () => left.splice(draw(run, left.length), 1)[0],
  )
}

/** The three boxes that fill a circle. */
const roundabout = (x: number, y: number, reach: number): Box[] => [
  around(x, y, reach, reach * 0.4),
  around(x, y, reach * 0.8, reach * 0.62),
  around(x, y, reach * 0.4, reach),
]

const placeOfStrike = (trap: Trap) =>
  trap.goal < 0 ? undefined : bellAt(trap, trap.goal)

const sing = (trap: Trap, run: Run) => {
  trap.isSpent = true
  tell(trap, run, "solved")
  turnTo(trap, run, "windup")
  for (let bell = 0; bell < BELLS; bell += 1) {
    const { x, y } = bellAt(trap, bell)
    scatterGold(run, PRIZE / BELLS, x, y)
  }
  const { x, y } = bellAt(trap, trap.order[BELLS - 1])
  spillCake(run, x, y)
}

/**
 * Four bells that have forgotten their song. A thread in the window leads from one to
 * the next: struck in that order, they sing, and foes can't bear it. One that is
 * struck too early screams, all around it. `goal` is the bell that does so.
 */
export const choir: TrapKind = {
  name: "Forgetful Choir",
  damage: 14,
  foeDamage: 30,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps } = trap
    if (trap.order.length === 0) {
      trap.order = shuffle(run)
      trap.goal = NOBODY
    }
    switch (mood) {
      case "idle":
        break
      case "windup":
        if (moodSteps < WINDUP_STEPS) break
        turnTo(trap, run, "strike", 0, placeOfStrike(trap))
        break
      case "strike":
        trap.at = moodSteps / SCREAM_STEPS
        if (moodSteps < SCREAM_STEPS) break
        trap.at = 0
        turnTo(trap, run, "rest")
        break
      case "rest":
        if (moodSteps < REST_STEPS) break
        trap.goal = NOBODY
        turnTo(trap, run, "idle")
        break
    }
  },
  harms(trap) {
    const { goal, box } = trap
    // They sing: foes hear it wherever they are.
    if (goal < 0) return [{ ...box, spares: "hero" }]
    const { x, y } = bellAt(trap, goal)
    return roundabout(x, y, SCREAM * Math.min(1, trap.at + 0.4))
  },
  handles: (trap) =>
    Array.from({ length: BELLS }, (_, i) => {
      const { x, y } = bellAt(trap, i)
      return around(x, y, BELL.half, BELL.high)
    }),
  onBlow(trap, run, { handle }) {
    const { order, count, mood, isSpent } = trap
    if (mood !== "idle" || isSpent) return true
    const place = bellAt(trap, handle)
    if (order[count] === handle) {
      trap.count += 1
      tell(trap, run, "right", place)
      // Each brings some of the light back, as a foe that falls does.
      const room = run.rooms[run.at]
      if (room.lostFoes === 0) {
        room.fallen = order
          .slice(0, trap.count)
          .map((bell) => bellAt(trap, bell))
        colorRoom(room)
      }
      if (trap.count === BELLS) sing(trap, run)
      return true
    }
    // One that has sung already does no harm.
    if (order.slice(0, count).includes(handle)) return true
    trap.count = 0
    trap.goal = handle
    turnTo(trap, run, "windup", 0, place)
    return true
  },
}
