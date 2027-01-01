import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import { createBody, isClear } from "@/src/sim/body"
import { CELL, ceilingAbove, type Grid } from "@/src/sim/grid"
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
type Home = Pick<Foe, "homeX" | "homeY" | "height">

/** The point in the ceiling over its home that it hangs from. */
export const pivotOf = ({ homeX, homeY, height }: Home, grid: Grid): Place => {
  return { x: homeX, y: ceilingAbove(grid, homeX, homeY - height) }
}

/** From its pivot to its middle. */
export const rodOf = ({ homeY, height }: Home, pivot: Place) =>
  homeY - height / 2 - pivot.y

/** In so many places its swing is looked at, to each side. */
const LOOKS = 8

/** Whether nothing is in the way of its whole swing. */
const fits = (grid: Grid, x: number, y: number) => {
  const home = { homeX: x, homeY: y, height: HEIGHT }
  const pivot = pivotOf(home, grid)
  const rod = rodOf(home, pivot)
  for (let i = -LOOKS; i <= LOOKS; i += 1) {
    const angle = (SWING * i) / LOOKS
    const at = pivot.x + sinOf(angle) * rod
    const low = pivot.y + cosOf(angle) * rod + HEIGHT / 2
    if (!isClear(createBody(at, low, WIDTH, HEIGHT), grid)) return false
  }
  return true
}

/** From 0 to 1, slow at both ends. */
const ease = (part: number) => (1 - cosOf(Math.PI * part)) / 2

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
  hangs: true,
  gold: 14,
  // Something to mind while the moon swings.
  goesWith: ["sloshpot", "dingle"],
  fits,
  guards: ({ mood }) => mood !== "rest",
  isHarmless: ({ mood }) => mood !== "strike",
  act(foe, run) {
    const { hero } = run
    const pivot = pivotOf(foe, run.rooms[run.at].grid)
    const rod = rodOf(foe, pivot)
    const { moodSteps, height } = foe
    const angle = atan2Of(foe.x - pivot.x, foe.y - height / 2 - pivot.y)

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
          return settle(sinOf(moodSteps / 50) * 0.015)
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
          return settle(sinOf(moodSteps / 7) * 0.02)
      }
    }

    const to = next()
    foe.vx = pivot.x + sinOf(to) * rod - foe.x
    foe.vy = pivot.y + cosOf(to) * rod + height / 2 - foe.y
  },
}
