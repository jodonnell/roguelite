import { CELL } from "@/src/sim/grid"
import { isLedgeAhead } from "@/src/sim/body"
import {
  type FoeKind,
  isProvoked,
  patrol,
  seesHeroAhead,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const PATROL_SPEED = 1.4
const ADVANCE_SPEED = 2.4
const NOTICES = 640
const NOTICES_ABOVE = 3 * CELL
/** For so long a hero behind it is safe from it. */
const TURN_STEPS = 34
/** It comes no closer than this before it rams. */
const NEAR = 2.5 * CELL
const RAMS_FROM = 330
const IDLE_STEPS = 26
const WINDUP_STEPS = 50
const RAM_SPEED = 13
const RAM_STEPS = 28
/** The first time it rams as soon as it sees somebody, and from as far as that is. */
const FIRST_RAM_STEPS = 48
/** A wall throws it back, so that nobody is shut in between them. */
const REBOUND_SPEED = 13
const REBOUND_BRAKING = 0.9
const DAZED_STEPS = 64

/**
 * A bookend shaped like a goat. It greets whoever it sees with a long ram, and whoever
 * hits it before that too. No blow gets past its brass brow: get behind it or above it,
 * or let it ram the air and hit it while it is dazed.
 */
export const buttress: FoeKind = {
  name: "Buttress",
  mark: "g",
  width: 92,
  height: 84,
  health: 40,
  weight: 2.4,
  touch: 13,
  isEager: true,
  gold: 13,
  // It holds the front, for one that throws or one that wards.
  goesWith: ["sloshpot", "dingle"],
  guards(foe, { hero }, direction) {
    const isFromAbove = hero.y <= foe.y - foe.height
    return foe.mood !== "rest" && !isFromAbove && direction !== foe.facing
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
        if (isProvoked(foe)) {
          turnToHero(foe, run)
          setMood(foe, "windup")
          break
        }
        const isAhead = x * foe.facing > 0
        foe.behindSteps = isAhead ? 0 : foe.behindSteps + 1
        if (foe.behindSteps > TURN_STEPS) {
          foe.behindSteps = 0
          turnToHero(foe, run)
          setMood(foe, "idle")
        }
        const isStopped =
          !isAhead || Math.abs(x) < NEAR || isLedgeAhead(foe, grid, foe.facing)
        foe.vx = isStopped ? 0 : foe.facing * ADVANCE_SPEED
        const from = foe.strikes === 0 ? NOTICES : RAMS_FROM
        if (foe.moodSteps > IDLE_STEPS && seesHeroAhead(foe, run, from)) {
          setMood(foe, "windup")
        }
        break
      }
      case "windup":
        foe.behindSteps = 0
        foe.vx = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = foe.facing * RAM_SPEED
        if (
          (foe.hitWall && foe.moodSteps > 1) ||
          isLedgeAhead(foe, grid, foe.facing) ||
          foe.moodSteps >= (foe.strikes === 1 ? FIRST_RAM_STEPS : RAM_STEPS)
        ) {
          foe.vx = foe.hitWall ? -foe.facing * REBOUND_SPEED : 0
          setMood(foe, "rest")
        }
        break
      case "rest": {
        const back = foe.facing > 0 ? -1 : 1
        foe.vx = isLedgeAhead(foe, grid, back) ? 0 : foe.vx * REBOUND_BRAKING
        if (foe.moodSteps >= DAZED_STEPS) setMood(foe, "idle")
        break
      }
    }
  },
}
