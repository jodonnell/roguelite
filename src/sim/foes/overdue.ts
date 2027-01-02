import { sinOf } from "@/src/sim/angles"
import type { Box } from "@/src/sim/body"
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
import { freeSpot, standsFree } from "./apart"

const HOVER_SPEED = 5.8
/** It gets out of another faster than that. */
const PARTS_SPEED = 7.5
const ACCELERATION = 0.16
const HOVER_ASIDE = 430
/** While another of them has its turn, or others are on both sides, it waits so far up. */
const WAITS_ABOVE = 270
const NOTICES = 900
/** From here its face is in the picture, and not behind the edge of it. */
const SWEEPS_FROM = 540
/** It sweeps only at a hero that is about as high as it is. */
const LEVEL = 100
const IDLE_STEPS = 8
/**
 * In which step of its wind-up it does what. It starts, rears up and rolls its train up
 * over its head, points at where it will go, and is about to let go.
 */
export const WINDUP = {
  rears: 8,
  points: 32,
  coils: 56,
  lets: 70,
} as const
export const SWEEP_SPEED = 15
const SWEEP_STEPS = 46
const REST_STEPS = 52
/** So long it takes to pull itself together after that. */
const GETS_UP_STEPS = 34
/** Slower than the slowest hero, and just over its head. */
const FLEE_SPEED = 6
const FLEES_ABOVE = 2.4 * CELL
const FLEES_WITHIN = 11 * CELL
/** It carries more than it is used to: after so long it has to stop for breath. */
const FLEES_STEPS = 3 * STEPS_PER_SECOND
const PANTS_STEPS = 1.75 * STEPS_PER_SECOND

/**
 * How far its train reaches over its back as it is rolled up, as a part of its height,
 * and how far its back does as it hangs there out of breath, or has a sack on it.
 */
const CREST = { up: 1, hangs: 0.3, from: -0.7, to: 0.42 }

/** What of it is up there: a blow at it hurts, and it hurts nobody. */
const crestOf = (foe: Foe): Box => {
  const { x, y, width, height, facing, mood, moodSteps } = foe
  const risen =
    mood !== "windup" ? CREST.hangs : Math.min(1, (moodSteps + 3) / 16)
  const ends = [CREST.from, CREST.to].map((at) => x + at * width * facing)
  return {
    left: Math.min(...ends),
    right: Math.max(...ends),
    top: y - height * (1 + CREST.up * risen),
    bottom: y,
  }
}

/** As it sweeps it is one long flat line, and only this part of its height hurts. */
const FLAT = 0.66
const lineOf = ({ x, y, width, height }: Foe): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - height * FLAT,
  bottom: y,
})

/** It has run out of breath on its way with the gold. */
export const isSpent = ({ purse, moodSteps }: Foe): boolean =>
  purse > 0 && moodSteps % (FLEES_STEPS + PANTS_STEPS) >= FLEES_STEPS

/** One at a time comes down, and first whoever has swept less: they would end up in each other. */
const waitsForAnother = (foe: Foe, { rooms, at }: Run) =>
  rooms[at].foes.some(
    (one) =>
      one !== foe &&
      one.kind === foe.kind &&
      one.purse === 0 &&
      Math.abs(one.x - foe.x) < NOTICES &&
      (one.mood !== "idle" ||
        one.strikes < foe.strikes ||
        (one.strikes === foe.strikes && one.id < foe.id)),
  )

const hover = (foe: Foe, run: Run) => {
  const way = wayToHero(foe, run)
  const bob = sinOf(foe.moodSteps / 18) * 24
  if (way.distance > NOTICES) {
    flyBy(foe, 0, bob, HOVER_SPEED, ACCELERATION)
    return
  }
  turnToHero(foe, run)
  const aside = way.x > 0 ? -HOVER_ASIDE : HOVER_ASIDE
  const level = foe.y + way.y
  const isWaiting = waitsForAnother(foe, run)
  const isFree = standsFree(foe, run)
  const { x, y } = freeSpot(foe, run, [
    ...[aside, -aside].map((to) => ({
      x: run.hero.x + to,
      y: isWaiting ? level - WAITS_ABOVE : level,
    })),
    ...[aside, -aside].map((to) => ({
      x: run.hero.x + to,
      y: level - WAITS_ABOVE,
    })),
    // Where many wait, they do so one over the other.
    { x: run.hero.x + aside, y: level - 1.6 * WAITS_ABOVE },
  ])
  const speed = isFree ? HOVER_SPEED : PARTS_SPEED
  flyBy(foe, x - foe.x, y - foe.y + bob, speed, ACCELERATION)
  const isLevel = Math.abs(way.y) < LEVEL && way.distance < SWEEPS_FROM
  const isReady = isProvoked(foe) || (foe.moodSteps > IDLE_STEPS && isLevel)
  if (isReady && isFree && !isWaiting) setMood(foe, "windup")
}

/** Makes off with the gold, and turns back over the hero's head at a wall. */
const flee = (foe: Foe, run: Run) => {
  const way = wayToHero(foe, run)
  if (foe.attack !== "laden") {
    foe.attack = "laden"
    foe.aimX = foe.facing
  }
  if (isSpent(foe)) {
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
 * sweep, unless another of them is on.
 */
export const overdue: FoeKind = {
  name: "Overdue",
  mark: "v",
  width: 280,
  height: 122,
  health: 40,
  weight: 0.8,
  touch: 22,
  flies: true,
  shies: 6,
  gold: 12,
  goesWith: ["lumbago", "leaflet", "puddlewick"],
  // With these she has a plan: see `pairs/`.
  bestWith: ["puddlewick", "lumbago"],
  steals: 0.3,
  isBodyHarmless: () => true,
  parts(foe) {
    const getsUp = foe.strikes > 0 && foe.moodSteps < GETS_UP_STEPS
    const isFlat = foe.mood === "idle" && !getsUp && foe.purse === 0
    if (isFlat) return []
    if (foe.mood === "strike") return [{ box: lineOf(foe), hurts: true }]
    return [{ box: crestOf(foe), hurts: false }]
  },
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
        // Until she has had her turn nobody can say that she runs away.
        if (foe.strikes === 0) foe.panted = 0
        // Once it points there, it goes there, and nowhere else.
        if (foe.moodSteps < WINDUP.points) turnToHero(foe, run)
        foe.vx = -foe.facing
        foe.vy = 0
        if (foe.moodSteps >= WINDUP.lets) setMood(foe, "strike")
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
