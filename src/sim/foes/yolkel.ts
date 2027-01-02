import { type Direction, boxOf, isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  FOE_GRAVITY,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const NOTICES = 12 * CELL
const TODDLE_SPEED = 3.2
/** They admire heroes from so far away, each from a place of its own behind the last. */
const RESPECT = 2.8 * CELL
const IN_A_ROW = CELL
/** So many are in it, each a little later than the one before. */
export const ROW = 4
/** So near to its place it stands still. */
const THERE = 10
const IDLE_STEPS = 16
/**
 * In which steps of its wind-up it begins with each part of it, if it is the first of its
 * row: it starts, sinks back into its shell, stands up out of that, and snaps shut.
 */
export const WINDUP = { gathers: 7, opens: 20, snaps: 51, jumps: 62 } as const
/** Each goes up so much later than the one before it, as corn pops. */
const POPS_APART = 4
/** So long it takes it to be back in its shell. */
const CLOSES = 3
/** How far it stands out of its shell. */
const STANDS_OUT = 46
/** And how far its wings do, to each side. */
const ARMS = 12
const REST_STEPS = 64
const UP = 17
const MOST_ACROSS = 17
/** So long it is in the air, if it lands as high as it began. */
const FLIGHT_STEPS = Math.round((2 * UP) / FOE_GRAVITY)
const TRAMPLES = 9

/** How much later than the first of its row it does everything. */
export const lagOf = ({ id }: Pick<Foe, "id">) => (id % ROW) * POPS_APART

/** What stands out of its shell can be hit as well. */
const yolkOf = (foe: Foe): readonly Part[] => {
  const { mood, moodSteps } = foe
  const isOpen =
    mood === "windup" &&
    moodSteps >= WINDUP.opens + lagOf(foe) &&
    moodSteps < WINDUP.snaps + CLOSES + lagOf(foe)
  if (!isOpen) return []
  const { left, right, top, bottom } = boxOf(foe)
  const box = {
    left: left - ARMS,
    right: right + ARMS,
    top: top - STANDS_OUT,
    bottom,
  }
  return [{ box, hurts: false }]
}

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
  width: 54,
  height: 68,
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
  parts: yolkOf,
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
        if (foe.moodSteps >= WINDUP.jumps + lagOf(foe)) setMood(foe, "strike")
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
