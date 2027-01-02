import { type Box, isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import {
  type Foe,
  type FoeKind,
  patrol,
  seesHeroAhead,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const WIDTH = 216
const HEIGHT = 228
const PATROL_SPEED = 0.8
const ADVANCE_SPEED = 1.5
const NOTICES = 11 * CELL
const NOTICES_ABOVE = 4 * CELL
/** For so long a hero behind it is safe from it. */
const TURN_STEPS = 46
/** It comes no closer than this before it rears. */
const NEAR = 2.6 * CELL
const REARS_FROM = 4.6 * CELL
const IDLE_STEPS = 50
const WINDUP_STEPS = 60
/** It falls forward for so long, and its horns go on into the roof. */
const FALL_SPEED = 11
const FALL_STEPS = 10
const STRIKE_STEPS = 16
/** It has to pull them out again. */
const STUCK_STEPS = 110

/** Its head, its horns and its chest, which it lifts up as it rears. */
const RISES = 92
const raisedOf = ({
  x,
  y,
  width,
  height,
  facing,
  mood,
  moodSteps,
}: Foe): Box => {
  const part =
    mood === "windup"
      ? moodSteps / WINDUP_STEPS
      : Math.max(0, 1 - moodSteps / FALL_STEPS)
  const ends = [x - facing * width * 0.2, x + (facing * width) / 2]
  return {
    left: Math.min(...ends),
    right: Math.max(...ends),
    top: y - height - RISES * Math.min(1, part * 1.6),
    bottom: y - height / 2,
  }
}

/** Its horns and its hooves, which come down before it. Its back harms nobody. */
const hornsOf = ({ x, y, width, height, facing }: Foe): Box => {
  const ends = [x + facing * width * 0.08, x + facing * (width / 2 + 24)]
  return {
    left: Math.min(...ends),
    right: Math.max(...ends),
    top: y - height * 0.72,
    bottom: y,
  }
}

/**
 * A goat of stone that has held up a wall for so long that it has become one. It rears,
 * and comes down horns first on whoever is before it. Go through under it as it stands
 * up there: behind it nothing happens, and its horns are stuck in the roof.
 */
export const buttress: FoeKind = {
  name: "Buttress",
  mark: "g",
  width: WIDTH,
  height: HEIGHT,
  health: 52,
  // No blow moves it.
  weight: 7,
  touch: 13,
  gold: 17,
  goesWith: ["dingle", "sockdolager", "dandelord", "sloshpot"],
  isBodyHarmless: () => true,
  parts(foe) {
    if (foe.mood !== "windup" && foe.mood !== "strike") return []
    const raised = { box: raisedOf(foe), hurts: false }
    if (foe.mood === "windup") return [raised]
    return [raised, { box: hornsOf(foe), hurts: true }]
  },
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    switch (foe.mood) {
      case "idle": {
        const { x, y } = wayToHero(foe, run)
        if (Math.abs(x) > NOTICES || Math.abs(y) > NOTICES_ABOVE) {
          patrol(foe, grid, PATROL_SPEED)
          break
        }
        const isAhead = x * foe.facing > 0
        foe.behindSteps = isAhead ? 0 : foe.behindSteps + 1
        if (foe.behindSteps > TURN_STEPS) {
          foe.behindSteps = 0
          turnToHero(foe, run)
        }
        const isStopped =
          !isAhead || Math.abs(x) < NEAR || isLedgeAhead(foe, grid, foe.facing)
        foe.vx = isStopped ? 0 : foe.facing * ADVANCE_SPEED
        if (foe.moodSteps > IDLE_STEPS && seesHeroAhead(foe, run, REARS_FROM)) {
          setMood(foe, "windup")
        }
        break
      }
      case "windup":
        foe.behindSteps = 0
        foe.vx = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike": {
        const isFalling =
          foe.moodSteps < FALL_STEPS && !isLedgeAhead(foe, grid, foe.facing)
        foe.vx = isFalling ? foe.facing * FALL_SPEED : 0
        if (foe.moodSteps === FALL_STEPS) {
          const x = foe.x + (foe.facing * foe.width) / 2
          run.events.push({ type: "thud", x, y: foe.y })
        }
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      }
      case "rest":
        foe.vx = 0
        if (foe.moodSteps >= STUCK_STEPS) setMood(foe, "idle")
        break
    }
  },
}
