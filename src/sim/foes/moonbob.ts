import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { createBody, isClear } from "@/src/sim/body"
import { CELL, ceilingAbove, type Grid } from "@/src/sim/grid"
import { type Foe, type FoeKind, setMood } from "./foe"

const WIDTH = 232
const HEIGHT = 232
/** How far it swings to each side, as an angle from hanging straight down. */
export const SWING = 0.76
/** It wakes when a hero is as near to its lower rim as this. */
const WAKES_WITHIN = 2 * CELL
const IDLE_STEPS = 70
export const WINDUP_STEPS = 80
/** It starts up, and only then draws back. */
export const STARTS = 10
/** At the end of the wind-up it hangs up there, full, and holds its breath for so long. */
export const HOLD_STEPS = 26
/** So long before it lets go, always, it rears once more. */
export const LAST_SIGN = 12
/** So much of the way back it has drawn by then. The rest is tension. */
const DRAWN = 0.95
/** From one side to the other, and from there back to the middle. */
export const ACROSS_STEPS = 92
const BACK_STEPS = 66
const DIZZY_STEPS = 120
/** It comes down the last of its way with some speed left, and rocks until it hangs. */
const GOES_ON = 0.86
/** How strongly it is drawn to where it hangs, and what is left of its speed. */
const PULL = 0.006
const LEFT = 0.95
/** What moves it while it sleeps. */
const SWAYS = 0.00016
/** It never rocks faster than this by itself, as an angle for each step. */
const MOST_ROCKING = 0.03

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

/** From 0 to 1, slow at both ends, or still going at the end if it has less `way`. */
const ease = (part: number, way = 1) =>
  (1 - cosOf(Math.PI * way * part)) / (1 - cosOf(Math.PI * way))

/**
 * The moon, which has come down and hangs on a rod, asleep. It draws back and
 * waxes until it is full, then swings through the room and back again. It never leaves its
 * arc: keep away from that while it is full, and hit it as it hangs there, waned and dizzy.
 */
export const moonbob: FoeKind = {
  name: "Moonbob",
  mark: "k",
  width: WIDTH,
  height: HEIGHT,
  health: 56,
  weight: 8,
  touch: 16,
  flies: true,
  hangs: true,
  gold: 14,
  // Something to mind while the moon swings.
  oneAtATime: true,
  goesWith: ["dingle", "rodomontade"],
  fits,
  act(foe, run) {
    const { hero } = run
    const pivot = pivotOf(foe, run.rooms[run.at].grid)
    const rod = rodOf(foe, pivot)
    const { moodSteps, height } = foe
    const angle = atan2Of(foe.x - pivot.x, foe.y - height / 2 - pivot.y)

    /** It rocks to and fro, ever less, from wherever it is and however fast it goes. */
    const settle = () => {
      const speed = (foe.vx * cosOf(angle) - foe.vy * sinOf(angle)) / rod
      const slowed = clamp(speed, -MOST_ROCKING, MOST_ROCKING) * LEFT
      return angle + slowed - angle * PULL
    }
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
          if (
            moodSteps > IDLE_STEPS &&
            away < rod + height / 2 + WAKES_WITHIN
          ) {
            foe.facing = hero.x < pivot.x ? -1 : 1
            setMood(foe, "windup")
          }
          // It sways in its sleep.
          return settle() + sinOf(moodSteps / 50) * SWAYS
        }
        case "windup": {
          if (moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
          const gathers = WINDUP_STEPS - HOLD_STEPS
          if (moodSteps <= STARTS) return settle()
          const left = gathers - moodSteps
          if (left <= 0) {
            const held = (moodSteps - gathers) / HOLD_STEPS
            return start * (DRAWN + (1 - DRAWN) * held)
          }
          // Slow to get going, as it is heavy, and slow as it gets there.
          const [was, now] = [1, 0].map((by) =>
            ease((gathers - STARTS - left - by) / (gathers - STARTS)),
          )
          return angle + ((start * DRAWN - angle) * (now - was)) / (1 - was)
        }
        case "strike": {
          if (moodSteps <= ACROSS_STEPS) {
            return start * (1 - 2 * ease(moodSteps / ACROSS_STEPS))
          }
          const back = (moodSteps - ACROSS_STEPS) / BACK_STEPS
          if (back >= 1) setMood(foe, "rest")
          return -start * (1 - ease(Math.min(1, back), GOES_ON))
        }
        case "rest":
          if (moodSteps >= DIZZY_STEPS) setMood(foe, "idle")
          return settle()
      }
    }

    const to = next()
    foe.vx = pivot.x + sinOf(to) * rod - foe.x
    foe.vy = pivot.y + cosOf(to) * rod + height / 2 - foe.y
  },
}
