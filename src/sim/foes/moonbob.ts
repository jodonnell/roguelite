import { CELL, ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import { type Foe, type FoeKind, setMood } from "./foe"

const WIDTH = 112
const HEIGHT = 112
/** How far it swings to each side, as an angle from hanging straight down. */
export const SWING = 0.85
/** It wakes when a hero is as near to its pivot as its rod is long, and this. */
const WAKES_WITHIN = 4 * CELL
const IDLE_STEPS = 70
const WINDUP_STEPS = 60
/** At the end of the wind-up it holds still for so long. */
const HOLD_STEPS = 16
/** From one side to the other, and from there back to the middle. */
export const ACROSS_STEPS = 78
const BACK_STEPS = 56
const DIZZY_STEPS = 130
const SETTLING = 0.12

type Place = Readonly<{ x: number; y: number }>

/** The point in the ceiling over its home that it hangs from. */
export const pivotOf = ({ homeX, homeY, height }: Foe, grid: Grid): Place => {
  return { x: homeX, y: ceilingAbove(grid, homeX, homeY - height) }
}

/** From its pivot to its middle. */
export const rodOf = ({ homeY, height }: Foe, pivot: Place) =>
  homeY - height / 2 - pivot.y

/** From 0 to 1, slow at both ends. */
const ease = (part: number) => (1 - Math.cos(Math.PI * part)) / 2

/** Looks for walls at so many places of its way, from one side to the other. */
const LOOKS = 24

/** Whether nothing is in the way of its swing, if it hangs here. */
const fits = (grid: Grid, x: number, y: number): boolean => {
  const top = ceilingAbove(grid, x, y - HEIGHT)
  const rod = y - HEIGHT / 2 - top
  return Array.from({ length: LOOKS + 1 }, (_, i) => i).every((i) => {
    const angle = SWING * ((2 * i) / LOOKS - 1)
    const middle = {
      x: x + Math.sin(angle) * rod,
      y: top + Math.cos(angle) * rod,
    }
    return [-1, 0, 1].every((a) =>
      [-1, 0, 1].every(
        (b) =>
          !isStoneAt(
            grid,
            middle.x + (a * WIDTH) / 2,
            // At rest it may touch the floor.
            middle.y + b * (HEIGHT / 2 - 1),
          ),
      ),
    )
  })
}

/**
 * The bob of a great clock's pendulum, with a moon's face, asleep on its rod. It
 * draws back, then swings through the room and back again. No blow harms it but
 * after that, while it hangs low and dizzy. It harms nobody but in its swing.
 */
export const moonbob: FoeKind = {
  name: "Moonbob",
  mark: "k",
  width: WIDTH,
  height: HEIGHT,
  health: 40,
  weight: 8,
  touch: 18,
  flies: true,
  fits,
  gold: 14,
  // Something to mind while the moon swings.
  goesWith: ["sloshpot", "dingle"],
  guards: ({ mood }) => mood !== "rest",
  isHarmless: ({ mood }) => mood !== "strike",
  act(foe, run) {
    const { hero } = run
    const pivot = pivotOf(foe, run.rooms[run.at].grid)
    const rod = rodOf(foe, pivot)
    const { moodSteps, height } = foe
    const angle = Math.atan2(foe.x - pivot.x, foe.y - height / 2 - pivot.y)

    /** If something stopped it in its swing, it comes down from there. */
    const settle = (to: number) => angle + (to - angle) * SETTLING
    /** Which way its rod is to point now. */
    const next = (): number => {
      // Its first swing goes the way that it faces.
      const start = -foe.facing * SWING
      switch (foe.mood) {
        case "idle": {
          const away = Math.hypot(
            hero.x - pivot.x,
            hero.y - hero.height / 2 - pivot.y,
          )
          if (moodSteps > IDLE_STEPS && away < rod + WAKES_WITHIN) {
            foe.facing = hero.x < pivot.x ? -1 : 1
            setMood(foe, "windup")
          }
          return settle(Math.sin(moodSteps / 50) * 0.015)
        }
        case "windup": {
          if (moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
          const left = WINDUP_STEPS - HOLD_STEPS - moodSteps
          return left <= 0 ? start : angle + (start - angle) / left
        }
        case "strike": {
          if (moodSteps <= ACROSS_STEPS) {
            return start * (1 - 2 * ease(moodSteps / ACROSS_STEPS))
          }
          const back = (moodSteps - ACROSS_STEPS) / BACK_STEPS
          if (back >= 1) setMood(foe, "rest")
          return -start * (1 - ease(Math.min(1, back)))
        }
        case "rest":
          if (moodSteps >= DIZZY_STEPS) setMood(foe, "idle")
          return settle(Math.sin(moodSteps / 7) * 0.02)
      }
    }

    const to = next()
    foe.vx = pivot.x + Math.sin(to) * rod - foe.x
    foe.vy = pivot.y + Math.cos(to) * rod + height / 2 - foe.y
  },
}
