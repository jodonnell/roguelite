import { floorUnder } from "@/src/sim/finds/harm"
import type { Foe, Part } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Champion, HAIL, TRICK } from "./champion"

const DROPS = 3
/** So much air is between it and the head of the hero. */
const HANGS_OVER = 2 * CELL
const FOLLOW_SPEED = 13
/** In the last steps before each drop it hangs still: where it falls is settled. */
export const STILL_STEPS = 16
export const SWELL_STEPS = 64
/** After that she has to get off the floor first. */
export const AGAIN_STEPS = 50
export const HUMS_FOR = 140
const DROP_SPEED = 20
/** If it finds no floor. */
const LONGEST_DROP = 70

const limit = (speed: number) =>
  Math.max(-FOLLOW_SPEED, Math.min(FOLLOW_SPEED, speed))

/** Over the head of the hero, wherever that goes. */
const follow = (foe: Foe, { hero }: Run) => {
  foe.vx = limit((hero.x - foe.x) / 5)
  foe.vy = limit((hero.y - hero.height - HANGS_OVER - foe.y) / 5)
}

/** How far she is seen over her body, and to each side of it. */
const spreadOf = ({ attack, mood }: Foe) => {
  if (attack === HAIL) return [20, 18]
  const isTrick = attack === TRICK
  switch (mood) {
    case "idle":
      return [0, 8]
    case "windup":
      return isTrick ? [48, 68] : [26, 40]
    case "strike":
      return [44, 26]
    case "rest":
      return [0, 24]
  }
}

/** All of that can be struck, and harms nobody. */
const spread = (foe: Foe): readonly Part[] => {
  const { x, y, width, height } = foe
  const [up, aside] = spreadOf(foe)
  const far = width / 2 + aside
  const box = { left: x - far, right: x + far, top: y - height - up, bottom: y }
  return [{ box, hurts: false }]
}

/**
 * A bell as large as all the others together. She hangs over you and drops, three times:
 * don't stand still. Then she lies on the floor, and her head hums.
 */
export const dingle: Champion = {
  name: "Madam Carillon",
  greeting: "Silence! I'm about to be loud.",
  size: 2.33,
  crown: 50,
  health: 34,
  gold: 45,
  traits: { parts: spread },
  trick: {
    windupSteps: SWELL_STEPS,
    againSteps: AGAIN_STEPS,
    restSteps: HUMS_FOR,
    prepare(foe, run, left) {
      if (left > STILL_STEPS) {
        follow(foe, run)
        return
      }
      foe.vx = 0
      foe.vy = -0.5
    },
    strike(foe, run) {
      const { hero, rooms, at } = run
      if (foe.moodSteps === 1) {
        const { grid } = rooms[at]
        foe.aimY = floorUnder(grid, foe.x, hero.y - 1) ?? hero.y
      }
      foe.vx = 0
      const left = foe.aimY - foe.y
      foe.vy = Math.max(0, Math.min(DROP_SPEED, left))
      const isDown = left < 1 || (foe.isGrounded && foe.moodSteps > 1)
      if (!isDown && foe.moodSteps < LONGEST_DROP) return "on"
      foe.vy = 0
      run.events.push({ type: "thud", x: foe.x, y: foe.y })
      run.events.push({ type: "chime", x: foe.x, y: foe.y })
      return (foe.reign?.beat ?? 0) < DROPS - 1 ? "again" : "done"
    },
  },
}
