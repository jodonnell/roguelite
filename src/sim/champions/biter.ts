import { type Foe, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { biter as plain } from "@/src/sim/foes/biter"
import type { Champion } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

const LUNGES = 3
const LUNGE_SPEED = 18
const LUNGE_STEPS = 32
/** In the last steps before each lunge it aims no more. */
const AIMED_STEPS = 20
/** How its covers go open before its first lunge, and before each of the others. */
export const TRICK_OPENS = {
  first: { rears: 5, opens: 27, snaps: 58 - AIMED_STEPS, lunges: 58 },
  again: { rears: 3, opens: 10, snaps: 46 - AIMED_STEPS, lunges: 46 },
} as const

/** Its teeth sink in if it meets stone about as straight as this. Else it slides on. */
const STRAIGHT = 0.55
const STUCK_STEPS = 125

/** Whether it has bitten into a wall, the floor or the ceiling. */
const isStuck = ({ hitWall, vy, aimX, aimY }: Foe) =>
  (hitWall && Math.abs(aimX) > STRAIGHT) ||
  (vy === 0 && Math.abs(aimY) > STRAIGHT)

/** All that he wears is about his middle, as far as this. */
const wornBox = ({ x, y, width, height, mood }: Foe) => {
  const far = width / 2 + (mood === "windup" ? 84 : 34)
  const middle = y - height / 2
  return {
    left: x - far,
    right: x + far,
    top: middle - width / 2,
    bottom: middle + height / 2,
  }
}

/**
 * It snaps up to three times, and takes aim anew each time. Have something solid
 * behind you and step aside: then its teeth are stuck in that.
 */
export const biter: Champion = {
  name: "Sir Hardback",
  greeting: "I have read the rules. Tasty.",
  size: 1.2,
  crown: 10,
  health: 4.8,
  gold: 45,
  trick: {
    windupSteps: TRICK_OPENS.first.lunges,
    againSteps: TRICK_OPENS.again.lunges,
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
  traits: {
    softness: softWhenDazed,
    // So can his crown and his mustache, and both his wings as he salutes.
    parts: (foe) => [
      ...(plain.parts?.(foe) ?? []),
      { box: wornBox(foe), hurts: false },
    ],
  },
}
