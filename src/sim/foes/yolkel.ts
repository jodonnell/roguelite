import { type Direction, boxOf, isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  FOE_GRAVITY,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const NOTICES = 12 * CELL
const TODDLE_SPEED = 1.8
/** It admires heroes from so far away, and comes no closer. */
const RESPECT = 3.5 * CELL
/** Whoever comes closer than this makes it take a step back. */
const TOO_NEAR = 2.4 * CELL
const IDLE_STEPS = 16
const WINDUP_STEPS = 26
const REST_STEPS = 78
const UP = 23
const MOST_ACROSS = 14
/** So long it is in the air, if it lands as high as it began. */
const FLIGHT_STEPS = Math.round((2 * UP) / FOE_GRAVITY)
const TRAMPLES = 22
/** It has cracked as far as it can. */
const MOST_CRACKS = 3
const SOFTER = 0.5

const hasJumped = ({ events }: Run) =>
  events.some(({ type }) => type === "jump" || type === "airJump")

/** Keeps the distance that a great admirer should. */
const admire = (foe: Foe, run: Run) => {
  const { x, distance } = wayToHero(foe, run)
  foe.vx = 0
  if (distance > NOTICES) return
  turnToHero(foe, run)
  const away: Direction = foe.facing > 0 ? -1 : 1
  const way =
    Math.abs(x) > RESPECT ? foe.facing : Math.abs(x) < TOO_NEAR ? away : 0
  const { grid } = run.rooms[run.at]
  if (way !== 0 && !isLedgeAhead(foe, grid, way)) foe.vx = way * TODDLE_SPEED
}

/**
 * Goes for the place where the hero comes down: it looks where that is as long as the
 * hero is in the air, and not any more. `aimY` tells that it has seen it.
 */
const fly = (foe: Foe, { hero }: Run) => {
  if (foe.moodSteps === 1) {
    foe.aimX = hero.x
    foe.aimY = hero.isGrounded ? 1 : 0
    foe.vy = -UP
  } else if (foe.isGrounded) {
    foe.vx = 0
    return true
  } else if (foe.aimY === 0) {
    foe.aimX = hero.x
    if (hero.isGrounded) foe.aimY = 1
  }
  const left = Math.max(1, FLIGHT_STEPS - foe.moodSteps)
  const across = (foe.aimX - foe.x) / left
  foe.vx = Math.max(-MOST_ACROSS, Math.min(MOST_ACROSS, across))
  return false
}

/**
 * An egg in its cup that wants to be a hero, and does what heroes do: when one jumps,
 * it jumps too, to where that one came down. Don't be there any more. Have others be
 * there. Each landing cracks it, and it gets softer.
 */
export const yolkel: FoeKind = {
  name: "Yolkel",
  mark: "n",
  width: 62,
  height: 96,
  health: 34,
  weight: 1.3,
  touch: 14,
  gold: 10,
  // They make heroes jump, and get what comes of it.
  goesWith: ["candleback", "puddlewick"],
  bestWith: ["candleback"],
  isHarmless: ({ mood }) => mood === "rest",
  softness: ({ cracks }) => 1 + SOFTER * cracks,
  tramples: (foe) =>
    foe.mood === "strike" && foe.vy > 0
      ? { box: boxOf(foe), damage: TRAMPLES }
      : null,
  act(foe, run) {
    switch (foe.mood) {
      case "idle":
        if (!foe.isGrounded) break
        admire(foe, run)
        if (foe.moodSteps <= IDLE_STEPS || !hasJumped(run)) break
        if (wayToHero(foe, run).distance < NOTICES) setMood(foe, "windup")
        break
      case "windup":
        foe.vx = 0
        turnToHero(foe, run)
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (!fly(foe, run)) break
        foe.cracks = Math.min(MOST_CRACKS, foe.cracks + 1)
        // It is told by its attack, so that it can be drawn.
        foe.attack = String(foe.cracks)
        run.events.push({
          type: "antic",
          foe: "yolkel",
          what: "lands",
          x: foe.x,
          y: foe.y,
        })
        setMood(foe, "rest")
        break
      case "rest":
        foe.vx = 0
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
