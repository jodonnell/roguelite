import { isLedgeAhead } from "@/src/sim/body"
import { type Foe, type Part, turnToHero } from "@/src/sim/foes/foe"
import { slipsmith as can } from "@/src/sim/foes/slipsmith"
import { CELL, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Champion, HAIL, TRICK } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

/** In the last steps before it goes it doesn't turn any more. */
const AIMED_STEPS = 12
const SKATE_SPEED = 17
/** So far behind the hero it loses its footing, or after so long. */
const PAST = 5 * CELL
const LONGEST_STEPS = 50
export const FALLEN_STEPS = 125
/** It runs on the spot, faster and faster, and one sees that it gets nowhere. */
export const RUNS_FOR = 62
/** It leans back so far, and can be hit there: also as it lies on its back. */
const LEANS = 120
const PUTS_OUT = 70

const leaning = ({ x, y, width, height, facing }: Foe): Part => {
  const [back, front] = [LEANS, PUTS_OUT].map((far) => width / 2 + far)
  const isRight = facing > 0
  return {
    box: {
      left: x - (isRight ? back : front),
      right: x + (isRight ? front : back),
      top: y - height * 1.4,
      bottom: y - 20,
    },
    hurts: false,
  }
}
const isLeaning = ({ attack, dazedSteps }: Foe) =>
  attack === TRICK || attack === HAIL || dazedSteps > 0

const isBlocked = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { x, y, width, height, facing } = foe
  const ahead = x + facing * (width / 2 + CELL / 3)
  return (
    (foe.hitWall && foe.moodSteps > 1) ||
    isLedgeAhead(foe, grid, facing) ||
    isStoneAt(grid, ahead, y - height * 0.7)
  )
}

/**
 * It skates on its own oil, right through whoever is there, and can't stop: behind them it
 * falls on its back. Jump over it, and be there.
 */
export const slipsmith: Champion = {
  name: "Duke Butterhands",
  greeting: "Out of my way! I can't stop!",
  size: 1.2,
  crown: 26,
  health: 8,
  chances: 6,
  gold: 60,
  traits: {
    parts: (foe) => [
      ...(can.parts?.(foe) ?? []),
      ...(isLeaning(foe) ? [leaning(foe)] : []),
    ],
    softness: softWhenDazed,
    onHit() {},
  },
  trick: {
    windupSteps: RUNS_FOR,
    // It always ends on its back before that.
    restSteps: 0,
    prepare(foe, run, left) {
      foe.vx = 0
      if (left > AIMED_STEPS) turnToHero(foe, run)
    },
    strike(foe, run) {
      foe.vx = foe.facing * SKATE_SPEED
      const isPast = (foe.x - run.hero.x) * foe.facing > PAST
      const isOver =
        isBlocked(foe, run) || isPast || foe.moodSteps >= LONGEST_STEPS
      if (isOver) {
        run.events.push({ type: "thud", x: foe.x, y: foe.y })
        dazeLord(run, foe, FALLEN_STEPS)
      }
      return "on"
    },
  },
}
