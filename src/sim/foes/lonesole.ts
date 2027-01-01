import { clamp } from "@/src/sim/between"
import { boxOf, overlaps } from "@/src/sim/body"
import {
  CELL,
  ceilingAbove,
  cellAt,
  type Grid,
  isStoneAt,
  isThin,
} from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood } from "./foe"

const WIDTH = 96
const HEIGHT = 102
/** It hangs so high over the hero's feet, if the ceiling lets it. */
const HOVER = 4.6 * CELL
/** So far under a ledge, and at least so far over a head. */
const UNDER_LEDGE = 16
const LEAST_DROP = 48
/** Its lace is never shorter than this. */
const LEAST_LACE = 26
/** Slower than the slowest hero, so that only who stands still is under it. */
const GLIDE_SPEED = 6.4
const GLIDE_ACCELERATION = 0.12
const HAUL_SPEED = 5
/** It goes no further than this from its own hook. */
const LEASH = 11 * CELL
const NOTICES = 13 * CELL
/** It lets go when it is so exactly over the hero. */
const OVER = 44
const IDLE_STEPS = 34
const WINDUP_STEPS = 34
const FALL_ACCELERATION = 2.4
const FALL_SPEED = 30
const REST_STEPS = 84
/** One that was cut down needs longer. */
const DROPPED_STEPS = 120
const TREAD_DAMAGE = 24
const TREAD_ASIDE = 14
/** Closer than this it has landed. */
const NEAR = 2

/** Where its lace is tied to the ceiling now. */
export const hookOf = ({ x, y, height }: Foe, grid: Grid) => ({
  x,
  y: ceilingAbove(grid, x, y - height),
})

/** The first ledge or floor under a place. */
const groundUnder = (grid: Grid, x: number, from: number): number => {
  const column = Math.floor(x / CELL)
  const last = grid.length * CELL
  for (let y = Math.ceil(from); y < last; y += 1) {
    const row = y / CELL
    if (Number.isInteger(row) && isThin(cellAt(grid, column, row))) return y
    if (isStoneAt(grid, x, y)) return y
  }
  return last
}

/**
 * How low it has to hang so that no ledge is between it and the hero. A ledge right over
 * the hero's head it can't get under: that one is good cover.
 */
const lowestLedge = (foe: Foe, { hero, rooms, at }: Run): number => {
  const { grid } = rooms[at]
  const column = Math.floor(foe.x / CELL)
  const head = hero.y - hero.height
  const last = Math.floor((hero.y - HOVER - foe.height) / CELL)
  for (let row = Math.floor(head / CELL); row >= Math.max(0, last); row -= 1) {
    if (!isThin(cellAt(grid, column, row))) continue
    const y = row * CELL + UNDER_LEDGE + foe.height
    if (y <= head - LEAST_DROP) return y
  }
  return 0
}

const hang = (foe: Foe, run: Run) => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const isNear =
    Math.abs(hero.x - foe.homeX) < NOTICES && Math.abs(hero.y - foe.y) < NOTICES
  const x = isNear
    ? clamp(hero.x, foe.homeX - LEASH, foe.homeX + LEASH)
    : foe.homeX
  const highest = hookOf(foe, grid).y + LEAST_LACE + foe.height
  const y = Math.max(
    highest,
    isNear ? hero.y - HOVER : foe.homeY - HOVER / 2,
    isNear ? lowestLedge(foe, run) : 0,
  )
  const glide = clamp((x - foe.x) / 6, -GLIDE_SPEED, GLIDE_SPEED)
  foe.vx += (glide - foe.vx) * GLIDE_ACCELERATION
  foe.vy = clamp((y - foe.y) / 8, -HAUL_SPEED, HAUL_SPEED)
  if (Math.abs(hero.x - foe.x) > OVER) {
    foe.facing = hero.x < foe.x ? -1 : 1
  }
  const isOver = Math.abs(hero.x - foe.x) < OVER && hero.y - hero.height > foe.y
  const isUp = Math.abs(y - foe.y) < CELL / 2
  if (isUp) foe.attack = ""
  if (isNear && isOver && isUp && foe.moodSteps > IDLE_STEPS) {
    setMood(foe, "windup")
  }
}

/** Goes down to the ledge or the floor under it. Tells whether it is there. */
const drop = (foe: Foe, { rooms, at }: Run): boolean => {
  if (foe.moodSteps === 1) {
    foe.aimY = groundUnder(rooms[at].grid, foe.x, foe.y)
    foe.vy = 0
  }
  const left = foe.aimY - foe.y
  foe.vx = 0
  if (left < NEAR || (foe.isGrounded && foe.moodSteps > 2)) {
    foe.vy = 0
    return true
  }
  foe.vy = Math.min(FALL_SPEED, foe.vy + FALL_ACCELERATION, left)
  return false
}

/** It doesn't look whom it treads on. */
export const tread = (foe: Foe, run: Run) => {
  run.events.push({
    type: "antic",
    foe: "lonesole",
    what: "treads",
    x: foe.x,
    y: foe.y,
  })
  const { left, right, top, bottom } = boxOf(foe)
  const under = {
    left: left - TREAD_ASIDE,
    right: right + TREAD_ASIDE,
    top,
    bottom: bottom + 1,
  }
  const others = run.rooms[run.at].foes.filter((one) => one !== foe)
  for (const other of others) {
    if (!overlaps(under, boxOf(other))) continue
    launch(run, {
      look: "tread",
      size: 20,
      damage: TREAD_DAMAGE,
      gravity: 0,
      x: other.x,
      y: other.y - other.height / 2 + 10,
      vx: 0,
      vy: 0,
      isFriendly: true,
      struck: others
        .filter((one) => one !== other)
        .map(({ id }) => id)
        .concat(foe.id),
      lasts: 1,
    })
  }
}

/**
 * An old boot that hangs from the rafters by its lace, and looks for the other one.
 * It treads on whatever stands still under it, also on foes. A blow while it hangs
 * makes it lose its hold.
 */
export const lonesole: FoeKind = {
  name: "Lonesole",
  mark: "j",
  width: WIDTH,
  height: HEIGHT,
  health: 32,
  weight: 1.6,
  touch: 18,
  flies: true,
  gold: 12,
  // Whom it can tread on, and who keeps the hero where it is.
  goesWith: ["candleback", "omnibus", "sloshpot", "tapewyrm"],
  bestWith: ["tapewyrm"],
  // Only being trodden on hurts, and running into it as it glides.
  isHarmless: ({ mood, attack }) =>
    mood === "rest" ||
    mood === "windup" ||
    attack === "dropped" ||
    attack === "climbs",
  softness: ({ mood, attack }) =>
    mood === "rest" ? (attack === "dropped" ? 1.6 : 1.3) : 1,
  onHit(foe) {
    // One that lies there already is only sent back up.
    if (foe.mood !== "rest") foe.attack = "dropped"
    else if (foe.attack !== "dropped") foe.attack = "climbs"
  },
  act(foe, run) {
    // A blow has cut it down.
    if (foe.attack === "dropped" && foe.mood === "idle") {
      if (drop(foe, run)) setMood(foe, "rest")
      return
    }
    switch (foe.mood) {
      case "idle":
        hang(foe, run)
        break
      case "windup":
        foe.vx = 0
        // It draws itself up a little, to come down the harder.
        foe.vy = foe.moodSteps < WINDUP_STEPS / 2 ? -1 : 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (!drop(foe, run)) break
        tread(foe, run)
        setMood(foe, "rest")
        break
      case "rest":
        foe.vx = 0
        foe.vy = 0
        if (
          foe.moodSteps >=
          (foe.attack === "dropped" ? DROPPED_STEPS : REST_STEPS)
        ) {
          foe.attack = "climbs"
          setMood(foe, "idle")
        }
        break
    }
  },
}
