import type { Run } from "@/src/sim/state"
import { ASK, windupOf } from "./ask"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

type Leap = Readonly<{
  noticesWithin: number
  idleSteps: number
  windupSteps: number
  restSteps: number
  /** How fast it goes up, and how fast across at most. */
  up: number
  across: number
  /** For how many steps it is in the air when it lands as high as it began. */
  flightSteps: number
  /** What it does as it comes down, where foes are bold. */
  slams?: (foe: Foe, run: Run) => void
}>

const clamp = (value: number, most: number) =>
  Math.max(-most, Math.min(most, value))

/** For foes that squat, then leap to where the hero was as they left the floor. */
export const leapAtHero =
  (leap: Leap): FoeKind["act"] =>
  (foe: Foe, run) => {
    const way = wayToHero(foe, run)
    if (foe.isGrounded && foe.mood !== "strike") foe.vx = 0
    switch (foe.mood) {
      case "idle":
        turnToHero(foe, run)
        if (
          foe.isGrounded &&
          foe.moodSteps > leap.idleSteps &&
          way.distance < leap.noticesWithin
        ) {
          setMood(foe, "windup")
        }
        break
      case "windup":
        turnToHero(foe, run)
        if (foe.moodSteps >= windupOf(foe, run, leap.windupSteps, !!leap.slams))
          setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === 1) {
          foe.aimX = clamp(way.x / leap.flightSteps, leap.across)
          foe.vx = foe.aimX
          foe.vy = -leap.up
        } else if (foe.isGrounded) {
          foe.vx = 0
          if (foe.attack === ASK) leap.slams?.(foe, run)
          setMood(foe, "rest")
          // A wall has stopped it, but it may get over the top of that yet.
        } else foe.vx = foe.aimX
        break
      case "rest":
        if (foe.moodSteps >= leap.restSteps) setMood(foe, "idle")
        break
    }
  }
