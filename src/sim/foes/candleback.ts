import { isLedgeAhead } from "@/src/sim/body"
import {
  type FoeKind,
  isProvoked,
  patrol,
  seesHeroAhead,
  setMood,
  turnToHero,
} from "./foe"

const PATROL_SPEED = 2
const CHARGE_SPEED = 12
const SIGHT = 620
const WINDUP_STEPS = 32
const CHARGE_STEPS = 60
const REST_STEPS = 48

/**
 * A beetle with a burning candle on its back. It charges at what it sees, and the first
 * time also at who hits it from behind, whatever they do then.
 */
export const candleback: FoeKind = {
  name: "Candleback",
  mark: "c",
  width: 96,
  height: 64,
  health: 28,
  weight: 1,
  touch: 20,
  isEager: true,
  gold: 9,
  // What comes along makes a jump over its charge harder.
  goesWith: ["biter", "puddlewick", "sloshpot", "slipsmith"],
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    switch (foe.mood) {
      case "idle":
        patrol(foe, grid, PATROL_SPEED)
        if (isProvoked(foe)) {
          turnToHero(foe, run)
          setMood(foe, "windup")
          break
        }
        if (seesHeroAhead(foe, run, SIGHT)) setMood(foe, "windup")
        break
      case "windup":
        // It leans back a little before it goes.
        foe.vx = foe.moodSteps < WINDUP_STEPS / 2 ? -foe.facing : 0
        if (isLedgeAhead(foe, grid, foe.facing > 0 ? -1 : 1)) foe.vx = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = foe.facing * CHARGE_SPEED
        if (
          (foe.hitWall && foe.moodSteps > 1) ||
          isLedgeAhead(foe, grid, foe.facing) ||
          foe.moodSteps >= CHARGE_STEPS
        ) {
          foe.vx = 0
          setMood(foe, "rest")
        }
        break
      case "rest":
        foe.vx = 0
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
