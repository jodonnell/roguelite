import { CELL, ceilingAbove } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const NOTICES = 15 * CELL
const IDLE_STEPS = 50
const WINDUP_STEPS = 48
const STRIKE_STEPS = 18
const REST_STEPS = 100
/** It keeps so far aside of the hero, and its bottom so high over the hero's feet. */
const ASIDE = 4.5 * CELL
const HIGH = 3.4 * CELL
/** Empty, it sinks until it is as high as this. */
const LOW = 0.5 * CELL
const TOP_SPEED = 3.6
const ACCELERATION = 0.08
const SINKS = 0.09
/** It stays so far under a ceiling. */
const UNDER = 20

const BALL = { size: 54, damage: 16, gravity: 0.21 }
const BALL_SPEED = 7.5
/** A ball is in the air for at least this long, so that it can be seen, and met. */
const LEAST_FLIGHT = 58

/** Flaps to a place beside the hero, so high over those feet, but not into a ceiling. */
const flapTo = (foe: Foe, run: Run, high: number, acceleration: number) => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const side = foe.x < hero.x ? -1 : 1
  const roof = ceilingAbove(grid, foe.x, foe.y - foe.height)
  const y = Math.max(roof + foe.height + UNDER, hero.y - high)
  const x = hero.x + side * ASIDE
  flyBy(foe, x - foe.x, y - foe.y, TOP_SPEED, acceleration)
}

/** It only flings from up there, unless something has kept it down for long. */
const isUp = (foe: Foe, { hero }: Run) =>
  hero.y - foe.y > HIGH * 0.75 || foe.moodSteps > 3 * IDLE_STEPS

const fling = (foe: Foe, run: Run) => {
  const { x, distance } = wayToHero(foe, run)
  const steps = Math.max(LEAST_FLIGHT, distance / BALL_SPEED)
  const y = foe.y - foe.height
  const down = run.hero.y - run.hero.height / 2 - y
  launch(run, {
    look: "ball",
    ...BALL,
    x: foe.x,
    y,
    vx: x / steps,
    vy: down / steps - (BALL.gravity * steps) / 2,
    by: foe.id,
  })
}

/**
 * A pot of jam that flaps about on its lids, and never comes down. It flings what is in
 * it from up there. Hit that, and it flies back at the pot. Empty, the pot sinks for a
 * while.
 */
export const sloshpot: FoeKind = {
  name: "Sloshpot",
  mark: "s",
  width: 146,
  height: 88,
  health: 20,
  weight: 1.4,
  touch: 12,
  gold: 10,
  flies: true,
  // Somebody to stand behind.
  goesWith: ["candleback", "crumbailiff", "puddlewick", "buttress"],
  act(foe, run) {
    switch (foe.mood) {
      case "idle": {
        const { distance } = wayToHero(foe, run)
        if (distance > NOTICES) {
          flyBy(foe, foe.homeX - foe.x, foe.homeY - foe.y, 2, ACCELERATION)
          break
        }
        turnToHero(foe, run)
        flapTo(foe, run, HIGH, ACCELERATION)
        if (foe.moodSteps > IDLE_STEPS && isUp(foe, run)) setMood(foe, "windup")
        break
      }
      case "windup":
        turnToHero(foe, run)
        foe.vx *= 0.9
        foe.vy *= 0.9
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx *= 0.9
        foe.vy *= 0.9
        if (foe.moodSteps === 1) fling(foe, run)
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        flapTo(foe, run, LOW, SINKS)
        foe.vx *= 0.8
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
