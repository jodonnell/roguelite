import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { type Box, isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const WALK_SPEED = 2.2
const NOTICES = 12 * CELL
/** It would rather stand as far off as its circles are wide. */
const LIKES = 5 * CELL
const IDLE_STEPS = 62
const WINDUP_STEPS = 60
/** From here on in the wind-up its legs are set: there is time to get in or out. */
export const AIMED_STEPS = 30
/** How far from its own middle the line may be. */
const LEAST = 3.4 * CELL
const MOST = 7 * CELL
/** In so many steps it is once around, and then the line stands for as long as this. */
export const SWEEP_STEPS = 26
export const STRIKE_STEPS = 132
const REST_STEPS = 50
/** It is giddy from turning, and each blow counts for more. */
const GIDDY_SOFTNESS = 1.6
/** The line is so thick, and is hit in pieces of this length. */
export const LINE = 20
const PIECE = 26
const CUTS = 14
const FULL = 2 * Math.PI
/** Its circles are around its hinge, and not around its feet. */
const HINGE_UP = 70

export const middleOfCircle = ({ x, y }: Pick<Foe, "x" | "y">) => ({
  x,
  y: y - HINGE_UP,
})

/** How much of its circle is there after so many steps of a strike, from 0 to 1. */
export const drawnOf = (steps: number) => clamp(steps / SWEEP_STEPS, 0, 1)

/** Where the line is so far around, from 0 to 1. It begins on the side of its back. */
export const pointAt = (foe: Foe, around: number) => {
  const { x, y } = middleOfCircle(foe)
  const angle = foe.aimY + foe.facing * around * FULL
  return {
    x: x + cosOf(angle) * foe.aimX,
    y: y + sinOf(angle) * foe.aimX,
  }
}

const lineOf = (foe: Foe): Box[] => {
  if (foe.mood !== "strike") return []
  const count = Math.ceil((foe.aimX * FULL) / PIECE)
  const drawn = Math.floor(count * drawnOf(foe.moodSteps))
  return Array.from({ length: drawn }, (_, i) => {
    const { x, y } = pointAt(foe, i / count)
    const half = LINE / 2
    return { left: x - half, right: x + half, top: y - half, bottom: y + half }
  })
}

const takeMeasure = (foe: Foe, { hero }: Run) => {
  const { x, y } = middleOfCircle(foe)
  const way = { x: hero.x - x, y: hero.y - hero.height / 2 - y }
  foe.aimX = clamp(Math.hypot(way.x, way.y), LEAST, MOST)
  // So the line gets to the hero last but not least: half way around.
  foe.aimY = atan2Of(-way.y, -way.x)
}

/**
 * A pair of compasses that likes everybody at a distance. It takes that of the hero, and
 * draws a circle just as wide: whoever keeps the distance is on the line. Get in, and
 * it is giddy, and nobody gets in after you. Get out, and it is safe in there.
 */
export const circumspect: FoeKind = {
  name: "Circumspect",
  mark: "A",
  width: 74,
  height: 122,
  health: 34,
  weight: 1.3,
  touch: 12,
  gold: 15,
  // Those that come to the hero have to get over the line, or are shut in with it.
  goesWith: ["candleback", "omnibus", "gavelkind"],
  bestWith: ["gavelkind"],
  isHarmless: ({ mood }) => mood === "rest",
  isBodyHarmless: ({ mood }) => mood === "strike",
  softness: ({ mood, moodSteps }) =>
    mood === "strike" && moodSteps > SWEEP_STEPS ? GIDDY_SOFTNESS : 1,
  parts: (foe) =>
    lineOf(foe).map((box) => ({ box, hurts: true, isHard: true })),
  // The line asks nobody whose friend they are.
  tramples(foe) {
    const pieces = lineOf(foe)
    if (pieces.length === 0) return null
    const { x, y } = middleOfCircle(foe)
    const { aimX: far } = foe
    const box = { left: x - far, right: x + far, top: y - far, bottom: y + far }
    return { box, damage: CUTS, pieces }
  },
  act(foe, run) {
    if (foe.isGrounded) foe.vx = 0
    switch (foe.mood) {
      case "idle": {
        const { x, distance } = wayToHero(foe, run)
        turnToHero(foe, run)
        if (distance > NOTICES || !foe.isGrounded) break
        const { grid } = run.rooms[run.at]
        if (Math.abs(x) > LIKES && !isLedgeAhead(foe, grid, foe.facing))
          foe.vx = foe.facing * WALK_SPEED
        if (foe.moodSteps <= IDLE_STEPS) break
        takeMeasure(foe, run)
        setMood(foe, "windup")
        break
      }
      case "windup":
        if (foe.moodSteps <= AIMED_STEPS) {
          turnToHero(foe, run)
          takeMeasure(foe, run)
        }
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
