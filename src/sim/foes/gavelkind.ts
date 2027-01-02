import { clamp } from "@/src/sim/between"
import { type Box, boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const NOTICES = 16 * CELL
/** It hangs so high over whoever it judges. */
const HANGS = 4.6 * CELL
const FLY_SPEED = 4.4
const TURNING = 0.07
const IDLE_STEPS = 50
const WINDUP_STEPS = 62
/** From here on in the wind-up its verdict stands: there is time to step aside. */
export const AIMED_STEPS = 30
/** It only judges who is so far under it, and nearly right there. */
const LEAST_FALL = 1.6 * CELL
const ASIDE = 1.5 * CELL
/** It draws itself up by this much before it comes down. */
const DRAWS_UP = 46
const FALLS_BY = 2.2
const MOST_SPEED = 26
/** It can't fall for longer than this. */
const LONGEST_FALL = 70
/** Its head is stuck in the floor for so long. */
const REST_STEPS = 80
const TRAMPLES = 16

/** Its handle sticks up out of its head, and is hit too. */
const HANDLE = { width: 44, height: 100 }
const handleOf = ({ x, y, height }: Foe): Box => ({
  left: x - HANDLE.width / 2,
  right: x + HANDLE.width / 2,
  top: y - height - HANDLE.height,
  bottom: y - height,
})

/** The floor under it is where the hero stood last. */
const takeAim = (foe: Foe, { hero }: Run) => {
  foe.aimX = hero.x
  if (hero.isGrounded || foe.aimY === 0) foe.aimY = hero.y
}

/**
 * The hammer of a judge, and nobody holds it. It hangs over whoever it judges, and comes
 * straight down: step aside, and hit it while its head sticks in the floor. The floor
 * asks nobody whose friend they are.
 */
export const gavelkind: FoeKind = {
  name: "Gavelkind",
  mark: "u",
  width: 170,
  height: 84,
  health: 32,
  weight: 1.9,
  touch: 16,
  gold: 14,
  flies: true,
  goesWith: ["alphabite", "omnibus", "rubric"],
  parts: (foe) => [{ box: handleOf(foe), hurts: false }],
  tramples: (foe) =>
    foe.mood === "strike" ? { box: boxOf(foe), damage: TRAMPLES } : null,
  act(foe, run) {
    const { hero } = run
    const { x, distance } = wayToHero(foe, run)
    switch (foe.mood) {
      case "idle": {
        turnToHero(foe, run)
        if (distance > NOTICES) {
          foe.vx *= 0.9
          foe.vy *= 0.9
          break
        }
        flyBy(foe, x, hero.y - HANGS - foe.y, FLY_SPEED, TURNING)
        const isOver = hero.y - foe.y > LEAST_FALL && Math.abs(x) < ASIDE
        if (!isOver || foe.moodSteps <= IDLE_STEPS) break
        takeAim(foe, run)
        setMood(foe, "windup")
        break
      }
      case "windup":
        if (foe.moodSteps <= AIMED_STEPS) {
          takeAim(foe, run)
          foe.vx = clamp((foe.aimX - foe.x) / 6, -FLY_SPEED, FLY_SPEED)
          foe.vy = 0
        } else {
          foe.vx = 0
          foe.vy = -DRAWS_UP / (WINDUP_STEPS - AIMED_STEPS)
        }
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike": {
        foe.vx = 0
        const left = foe.aimY - foe.y
        const isDown = left <= 0 || (foe.isGrounded && foe.moodSteps > 1)
        if (isDown || foe.moodSteps > LONGEST_FALL) {
          foe.vy = 0
          run.events.push({ type: "verdict", x: foe.x, y: foe.y })
          setMood(foe, "rest")
        } else
          foe.vy = Math.min(left, MOST_SPEED, Math.max(0, foe.vy) + FALLS_BY)
        break
      }
      case "rest":
        foe.vx = 0
        foe.vy = 0
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
