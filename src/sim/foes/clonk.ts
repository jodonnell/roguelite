import { CELL } from "@/src/sim/grid"
import { type FoeKind, setMood, wayToHero } from "./foe"

const WIND_UP_SPEED = 5
const CREEP_SPEED = 4.2
const NOTICES = 780
/** It lets go when the hero is so near to being right under it. */
const DROPS_WITHIN = 0.6 * CELL
const IDLE_STEPS = 40
const WINDUP_STEPS = 34
const DROP_SPEED = 25
const REST_STEPS = 84

/**
 * A lead weight from the tower's clock. It creeps along the ceiling after the
 * hero, and lets go. Step aside, and hit it while it lies there.
 */
export const clonk: FoeKind = {
  name: "Clonk",
  mark: "k",
  width: 84,
  height: 96,
  health: 36,
  weight: 8,
  touch: 18,
  flies: true,
  gold: 12,
  act(foe, run) {
    const way = wayToHero(foe, run)
    switch (foe.mood) {
      case "idle": {
        // It is all the way up when the ceiling has stopped it.
        const isUp = foe.vy === 0 && foe.moodSteps > 1
        foe.vy = -WIND_UP_SPEED
        foe.vx = 0
        if (!isUp || Math.abs(way.x) > NOTICES || way.y < 0) break
        foe.vx = Math.max(-CREEP_SPEED, Math.min(CREEP_SPEED, way.x))
        if (foe.moodSteps > IDLE_STEPS && Math.abs(way.x) < DROPS_WITHIN) {
          setMood(foe, "windup")
        }
        break
      }
      case "windup":
        foe.vx = 0
        foe.vy = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = 0
        foe.vy = DROP_SPEED
        if (foe.isGrounded && foe.moodSteps > 1) {
          run.events.push({ type: "slam", x: foe.x, y: foe.y })
          setMood(foe, "rest")
        }
        break
      case "rest":
        foe.vx = 0
        foe.vy = 0
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
