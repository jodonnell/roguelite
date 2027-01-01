import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const NOTICES = 15 * CELL
const NOTICES_ABOVE = 7 * CELL
const IDLE_STEPS = 56
const WINDUP_STEPS = 50
/** From here on in the wind-up its verdict stands: there is time to step aside. */
export const AIMED_STEPS = 24
const STRIKE_STEPS = 20
const REST_STEPS = 72
/** The boards that come up are so wide, and this high at their highest. */
export const BOARDS_WIDTH = 2.1 * CELL
export const BOARDS_HEIGHT = 1.5 * CELL
/** They hurt only as they go up, not while they sink again. */
const RISING_STEPS = 9
const TRAMPLES = 16

/** How far the boards are up, from 0 to 1. */
export const riseOf = ({ mood, moodSteps }: Foe): number => {
  if (mood !== "strike") return 0
  if (moodSteps <= RISING_STEPS) return 1 - (1 - moodSteps / RISING_STEPS) ** 3
  return (STRIKE_STEPS - moodSteps) / (STRIKE_STEPS - RISING_STEPS)
}

const boardsOf = (foe: Foe): Box => ({
  left: foe.aimX - BOARDS_WIDTH / 2,
  right: foe.aimX + BOARDS_WIDTH / 2,
  top: foe.aimY - BOARDS_HEIGHT * riseOf(foe),
  bottom: foe.aimY,
})
const isRising = ({ mood, moodSteps }: Foe) =>
  mood === "strike" && moodSteps > 0 && moodSteps <= RISING_STEPS

/** Where its head lies once it has come down, until it gets it out again. */
const HEAD_REACH = 84
const HEAD_HEIGHT = 66
const headOf = ({ x, y, facing }: Foe): Box => ({
  left: facing > 0 ? x : x - HEAD_REACH,
  right: facing > 0 ? x + HEAD_REACH : x,
  top: y - HEAD_HEIGHT,
  bottom: y,
})
const partsOf = (foe: Foe): Part[] => {
  const { mood } = foe
  if (mood === "idle" || mood === "windup") return []
  if (mood === "rest") return [{ box: headOf(foe), hurts: false }]
  const head = { box: headOf(foe), hurts: true }
  return [
    head,
    ...(isRising(foe)
      ? [{ box: boardsOf(foe), hurts: true, isHard: true }]
      : []),
  ]
}

/** From its last look on, until the boards are up. */
const AHEAD_STEPS = WINDUP_STEPS - AIMED_STEPS + RISING_STEPS / 2

/** Whoever runs is judged where that leads, as far as its floor goes. */
const takeAim = (foe: Foe, { hero, rooms, at }: Run) => {
  // Who is in the air is judged where it last stood.
  if (!hero.isGrounded) return
  const { x, y, vx } = hero
  foe.aimX = x
  foe.aimY = y
  const far = vx * AHEAD_STEPS
  for (let part = 1; part > 0; part -= 1 / 8) {
    const floor = walkTo(rooms[at].grid, hero, x + far * part)
    if (floor === null) continue
    foe.aimX = x + far * part
    foe.aimY = floor
    return
  }
}

/**
 * A gavel that is judge and jury. It nods, and the floor flies up under whoever it
 * found guilty, wherever that is, and before whoever runs from it. The floor asks nobody whose friend they are. Its
 * head sticks in the floor after that.
 */
export const gavelkind: FoeKind = {
  name: "Gavelkind",
  mark: "u",
  width: 80,
  height: 100,
  health: 32,
  weight: 1.7,
  touch: 16,
  gold: 14,
  // Those that come to the hero, where the floor flies up.
  goesWith: ["candleback", "omnibus"],
  isHarmless: ({ mood }) => mood === "rest",
  parts: partsOf,
  tramples: (foe) =>
    isRising(foe) ? { box: boardsOf(foe), damage: TRAMPLES } : null,
  act(foe, run) {
    if (foe.isGrounded) foe.vx = 0
    switch (foe.mood) {
      case "idle": {
        const { x, y } = wayToHero(foe, run)
        turnToHero(foe, run)
        const isNear = Math.abs(x) < NOTICES && Math.abs(y) < NOTICES_ABOVE
        if (foe.moodSteps <= IDLE_STEPS || !isNear) break
        if (!run.hero.isGrounded) break
        takeAim(foe, run)
        setMood(foe, "windup")
        break
      }
      case "windup":
        if (foe.moodSteps <= AIMED_STEPS) {
          turnToHero(foe, run)
          takeAim(foe, run)
        }
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === 1)
          run.events.push({ type: "verdict", x: foe.aimX, y: foe.aimY })
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
