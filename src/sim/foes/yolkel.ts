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
const TODDLE_SPEED = 3.2
/** They admire heroes from so far away, each from a place of its own behind the last. */
const RESPECT = 2.6 * CELL
const IN_A_ROW = 0.75 * CELL
const ROW = 4
/** So near to its place it stands still. */
const THERE = 10
const IDLE_STEPS = 16
const WINDUP_STEPS = 44
const REST_STEPS = 64
const UP = 17
const MOST_ACROSS = 17
/** So long it is in the air, if it lands as high as it began. */
const FLIGHT_STEPS = Math.round((2 * UP) / FOE_GRAVITY)
const TRAMPLES = 9

const hasJumped = ({ events }: Run) =>
  events.some(({ type }) => type === "jump" || type === "airJump")

/** They stand in a row, like chicks behind a hen that runs away from them. */
const admire = (foe: Foe, run: Run) => {
  const { x, distance } = wayToHero(foe, run)
  foe.vx = 0
  if (distance > NOTICES) return
  turnToHero(foe, run)
  const left = Math.abs(x) - RESPECT - (foe.id % ROW) * IN_A_ROW
  if (Math.abs(left) < THERE) return
  const away: Direction = foe.facing > 0 ? -1 : 1
  const way = left > 0 ? foe.facing : away
  const { grid } = run.rooms[run.at]
  if (!isLedgeAhead(foe, grid, way)) foe.vx = way * TODDLE_SPEED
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
 * Little eggs that want to be heroes, and never come alone. When one jumps, all of them
 * jump too, to where that one came down. Stay on the floor, and sweep them up.
 */
export const yolkel: FoeKind = {
  name: "Yolkel",
  mark: "Y",
  width: 42,
  height: 50,
  health: 8,
  weight: 0.6,
  touch: 7,
  gold: 3,
  swarm: 4,
  strikesTogether: true,
  // They make heroes jump.
  goesWith: ["candleback", "puddlewick"],
  bestWith: ["candleback"],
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
        // One after the other, as corn pops.
        if (foe.moodSteps >= WINDUP_STEPS + (foe.id % ROW) * 4)
          setMood(foe, "strike")
        break
      case "strike":
        if (!fly(foe, run)) break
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
