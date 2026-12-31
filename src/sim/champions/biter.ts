import { turnToHero, wayToHero } from "@/src/sim/foes/foe"
import type { Champion } from "./champion"

const LUNGES = 3
const LUNGE_SPEED = 18
const LUNGE_STEPS = 24
/** In the last steps before each lunge it aims no more. */
const AIMED_STEPS = 11

/** It snaps three times, and takes aim anew each time. Step aside three times. */
export const biter: Champion = {
  name: "Sir Hardback",
  greeting: "I have read the rules. Tasty.",
  size: 1.45,
  crown: 10,
  health: 3.5,
  gold: 45,
  trick: {
    windupSteps: 40,
    againSteps: 27,
    restSteps: 95,
    prepare(foe, run, left) {
      if (left >= AIMED_STEPS) {
        const { x, y, distance } = wayToHero(foe, run)
        turnToHero(foe, run)
        foe.aimX = x / distance
        foe.aimY = y / distance
      }
      // It comes to a halt, then draws back a little.
      foe.vx = foe.vx * 0.8 - foe.aimX * 0.4
      foe.vy = foe.vy * 0.8 - foe.aimY * 0.4
    },
    strike(foe) {
      foe.vx = foe.aimX * LUNGE_SPEED
      foe.vy = foe.aimY * LUNGE_SPEED
      const isStopped = foe.hitWall && foe.moodSteps > 1
      if (foe.moodSteps < LUNGE_STEPS && !isStopped) return "on"
      const isLast = (foe.reign?.beat ?? 0) >= LUNGES - 1
      return isLast ? "done" : "again"
    },
  },
}
