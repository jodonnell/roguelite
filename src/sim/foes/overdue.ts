import { sinOf } from "@/src/sim/angles"
import { CELL } from "@/src/sim/grid"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  flyBy,
  isProvoked,
  setMood,
  stopShort,
  turnToHero,
  wayToHero,
} from "./foe"

const HOVER_SPEED = 4.2
const ACCELERATION = 0.12
const HOVER_ASIDE = 330
const NOTICES = 900
const SWEEPS_FROM = 540
/** It sweeps only at a hero that is about as high as it is. */
const LEVEL = 100
const IDLE_STEPS = 30
const WINDUP_STEPS = 48
export const SWEEP_SPEED = 13
const SWEEP_STEPS = 52
const REST_STEPS = 38
/** Slower than the slowest hero, and just over its head. */
const FLEE_SPEED = 6
const FLEES_ABOVE = 2.4 * CELL
const FLEES_WITHIN = 11 * CELL
/** It carries more than it is used to: after so long it has to stop for breath. */
const FLEES_STEPS = 3 * STEPS_PER_SECOND
const PANTS_STEPS = 1.75 * STEPS_PER_SECOND

const hover = (foe: Foe, run: Run) => {
  const way = wayToHero(foe, run)
  const bob = sinOf(foe.moodSteps / 18) * 24
  if (way.distance > NOTICES) {
    flyBy(foe, 0, bob, HOVER_SPEED, ACCELERATION)
    return
  }
  turnToHero(foe, run)
  const aside = way.x > 0 ? -HOVER_ASIDE : HOVER_ASIDE
  flyBy(foe, way.x + aside, way.y + bob, HOVER_SPEED, ACCELERATION)
  const isLevel = Math.abs(way.y) < LEVEL && way.distance < SWEEPS_FROM
  const isReady = isProvoked(foe) || (foe.moodSteps > IDLE_STEPS && isLevel)
  if (isReady) setMood(foe, "windup")
}

/** Makes off with the gold, and turns back over the hero's head at a wall. */
const flee = (foe: Foe, run: Run) => {
  const way = wayToHero(foe, run)
  if (foe.attack !== "laden") {
    foe.attack = "laden"
    foe.aimX = foe.facing
  }
  if (foe.moodSteps % (FLEES_STEPS + PANTS_STEPS) >= FLEES_STEPS) {
    flyBy(foe, 0, way.y, HOVER_SPEED, ACCELERATION)
    return
  }
  if (foe.hitWall) foe.aimX = -foe.aimX
  foe.facing = foe.aimX < 0 ? -1 : 1
  const speed = Math.abs(way.x) < FLEES_WITHIN ? FLEE_SPEED : FLEE_SPEED / 3
  const bob = sinOf(foe.moodSteps / 12) * 40
  foe.vx += (foe.aimX * speed - foe.vx) * ACCELERATION
  const rise = Math.max(-5, Math.min(5, (way.y - FLEES_ABOVE + bob) / 20))
  foe.vy += (rise - foe.vy) * ACCELERATION
}

/**
 * The ghost of a librarian, still out for fines, who lies in the air and trails a gown
 * as long as a corridor. Jump as she comes. Its touch takes gold, and then it
 * flees with it: fell it to get all of it back. The first blow brings on its first
 * sweep, and no other holds that up.
 */
export const overdue: FoeKind = {
  name: "Overdue",
  mark: "v",
  width: 210,
  height: 92,
  health: 40,
  weight: 0.8,
  touch: 22,
  isEager: true,
  flies: true,
  gold: 12,
  goesWith: ["lumbago", "leaflet", "puddlewick"],
  // With these she has a plan: see `pairs/`.
  bestWith: ["puddlewick", "lumbago"],
  steals: 0.3,
  act(foe, run) {
    if (foe.purse > 0) {
      flee(foe, run)
      return
    }
    switch (foe.mood) {
      case "idle":
        hover(foe, run)
        break
      case "windup":
        turnToHero(foe, run)
        // It draws back a little, to show which way it will go.
        foe.vx = -foe.facing
        foe.vy = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = foe.facing * SWEEP_SPEED
        foe.vy = 0
        if (foe.moodSteps >= SWEEP_STEPS || (foe.hitWall && foe.moodSteps > 1))
          setMood(foe, "rest")
        break
      case "rest":
        stopShort(foe)
        foe.vy = 0
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
