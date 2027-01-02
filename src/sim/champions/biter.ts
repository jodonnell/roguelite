import { type Foe, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import type { Champion } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

const LUNGES = 3
const LUNGE_SPEED = 18
const LUNGE_STEPS = 32
/** In the last steps before each lunge it aims no more. */
const AIMED_STEPS = 11

/** Its teeth sink in if it meets stone about as straight as this. Else it slides on. */
const STRAIGHT = 0.55
const STUCK_STEPS = 125

/** Whether it has bitten into a wall, the floor or the ceiling. */
const isStuck = ({ hitWall, vy, aimX, aimY }: Foe) =>
  (hitWall && Math.abs(aimX) > STRAIGHT) ||
  (vy === 0 && Math.abs(aimY) > STRAIGHT)

/**
 * It snaps up to three times, and takes aim anew each time. Have something solid
 * behind you and step aside: then its teeth are stuck in that.
 */
export const biter: Champion = {
  name: "Sir Hardback",
  greeting: "I have read the rules. Tasty.",
  size: 1.45,
  crown: 10,
  health: 8.5,
  gold: 45,
  trick: {
    windupSteps: 48,
    againSteps: 32,
    restSteps: 48,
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
    strike(foe, run) {
      if (foe.moodSteps > 1 && isStuck(foe)) {
        run.events.push({ type: "thud", x: foe.x, y: foe.y })
        dazeLord(run, foe, STUCK_STEPS)
        return "on"
      }
      foe.vx = foe.aimX * LUNGE_SPEED
      foe.vy = foe.aimY * LUNGE_SPEED
      if (foe.moodSteps < LUNGE_STEPS) return "on"
      const isLast = (foe.reign?.beat ?? 0) >= LUNGES - 1
      return isLast ? "done" : "again"
    },
  },
  traits: { softness: softWhenDazed },
}
