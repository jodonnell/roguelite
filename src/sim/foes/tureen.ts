import { type FoeKind, type Foe, setMood } from "./foe"
import { serve } from "@/src/sim/candles/secondHelping"

const SPEED = 3.1
const ACCELERATION = 0.06
/** It hangs so far over the head of whom it is for. */
const HANGS_OVER = 26
/** From so near it can pour. */
const POURS_WITHIN = 60
const FLIES_FOR_AT_LEAST = 50
const WINDUP_STEPS = 66
const STRIKE_STEPS = 18
export const REST_STEPS = 34

/** Goes there at a steady pace, and swings a little, so as to spill nothing. */
const goTo = (foe: Foe, x: number, y: number) => {
  const [right, down] = [x - foe.x, y - foe.y]
  const far = Math.hypot(right, down) || 1
  const speed = Math.min(SPEED, far / 12)
  foe.vx += ((right / far) * speed - foe.vx) * ACCELERATION
  foe.vy += ((down / far) * speed - foe.vy) * ACCELERATION
  return far
}

/**
 * Soup for a lord who isn't well. It flies slowly over to them and pours: any blow
 * breaks it, and what was meant for the lord is the hero's. It harms nobody.
 */
export const tureen: FoeKind = {
  name: "Tureen",
  mark: "U",
  width: 124,
  height: 92,
  // Any blow breaks it, however many candles burn.
  health: 0.1,
  weight: 3,
  touch: 0,
  flies: true,
  helps: true,
  byCandle: true,
  isHarmless: () => true,
  gold: 1,
  act(foe, run) {
    const lord = run.rooms[run.at].foes.find(({ id }) => id === foe.aimX)
    const to =
      lord && lord !== foe
        ? { x: lord.x, y: lord.y - lord.height - HANGS_OVER }
        : { x: foe.homeX, y: foe.homeY }
    switch (foe.mood) {
      case "idle": {
        if (Math.abs(to.x - foe.x) > POURS_WITHIN)
          foe.facing = to.x < foe.x ? -1 : 1
        const far = goTo(foe, to.x, to.y)
        const isThere = far < POURS_WITHIN || (foe.hitWall && far < 200)
        if (isThere && foe.moodSteps > FLIES_FOR_AT_LEAST)
          setMood(foe, "windup")
        break
      }
      case "windup":
        goTo(foe, to.x, to.y)
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx *= 0.8
        foe.vy *= 0.8
        if (foe.moodSteps === 1 && lord) serve(run, foe, lord)
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        // Empty, and very pleased with itself.
        foe.vx *= 0.9
        foe.vy = Math.max(-6, foe.vy - 0.3)
        if (foe.moodSteps > REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
