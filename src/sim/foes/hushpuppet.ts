import { isLedgeAhead } from "@/src/sim/body"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { standsFree, wayThrough } from "./apart"
import { hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  type Part,
  patrol,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const GLIDE_SPEED = 3.2
const NOTICES = 12 * CELL
const WIDTH = 202
const HEIGHT = 270
/** Its finger is so long, and so thick. */
const FINGER = 240
const THICK = 80
/** It raises it at who is so near, and as high as it is. */
const NEAR = FINGER + WIDTH * 0.3
const LEVEL = 2.5 * CELL
const IDLE_STEPS = 18
/**
 * From so many steps of its wind-up on it does each of these: after its start it makes a
 * fist, puts up one finger, and holds its breath. Last it cocks that, always as long
 * before it falls: there is time to walk past it, as it turns no more.
 */
export const WINDUP = { fist: 11, rises: 29, holds: 45, cocks: 66 }
const WINDUP_STEPS = 78
/** Like a tree: it takes a moment to come down. */
export const FALLS_FOR = 9
const STRIKE_STEPS = 21
/** And longer to be picked up again. */
const REST_STEPS = 110
export const PICKED_UP = 80
export const CURLED_UP = PICKED_UP + 18
/** So high its finger is over it. */
const OVER = 160
/** And so far to each side of it, as it unrolls. */
const ASIDE = 162

/** Its finger: over it as it warns, and then before it on the floor. */
const fingerOf = ({ mood, moodSteps, facing, x, y }: Foe): Part[] => {
  const isFalling = mood === "strike" && moodSteps < FALLS_FOR
  const isUp = isFalling || mood === "windup"
  const isDown = mood === "strike" || (mood === "rest" && moodSteps < CURLED_UP)
  const top = y - HEIGHT
  const up = {
    left: x - ASIDE,
    right: x + ASIDE,
    top: top - OVER,
    bottom: top,
  }
  const parts = isUp ? [{ box: up, hurts: false }] : []
  if (!isDown) return parts
  const [near, far] = [x, x + facing * (WIDTH / 2 + FINGER)]
  const box = {
    left: Math.min(near, far),
    right: Math.max(near, far),
    top: y - THICK,
    bottom: y,
  }
  const hurts = mood === "strike" && !isFalling
  return [...parts, { box, hurts }]
}

const glide = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { x, y, distance } = wayToHero(foe, run)
  if (distance > NOTICES || !hasClearWay(foe, run)) {
    patrol(foe, grid, GLIDE_SPEED / 2)
    return
  }
  turnToHero(foe, run)
  const isNear = Math.abs(x) < NEAR
  const goes = !isNear && !isLedgeAhead(foe, grid, foe.facing)
  const to = wayThrough(foe, run, goes ? foe.facing : 0)
  foe.vx = to * GLIDE_SPEED
  const isFree = standsFree(foe, run)
  if (foe.moodSteps > IDLE_STEPS && isNear && isFree && Math.abs(y) < LEVEL)
    setMood(foe, "windup")
}

/**
 * A glove as large as a door, that wants silence. Up goes its finger, and then that
 * comes down before it like a tree: be behind it by then.
 */
export const hushpuppet: FoeKind = {
  name: "Hushpuppet",
  mark: "n",
  width: WIDTH,
  height: HEIGHT,
  parts: fingerOf,
  health: 66,
  weight: 2.4,
  touch: 27,
  gold: 16,
  goesWith: ["leaflet", "eavesdropper"],
  bestWith: ["eavesdropper"],
  // There has to be room over it for its finger.
  fits: (grid, x, y) => ceilingAbove(grid, x, y - HEIGHT) <= y - HEIGHT - OVER,
  act(foe, run) {
    foe.vx = 0
    switch (foe.mood) {
      case "idle":
        glide(foe, run)
        break
      case "windup":
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === FALLS_FOR)
          run.events.push({
            type: "thud",
            x: foe.x + foe.facing * (WIDTH / 2 + FINGER * 0.7),
            y: foe.y,
          })
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
