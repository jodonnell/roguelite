import { CELL, ceilingAbove } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { standsFree } from "./apart"
import { hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  type Part,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const NOTICES = 15 * CELL
const IDLE_STEPS = 50
/** Where another one is, it looks for a place of its own, but no longer. */
const WAITS_FOR = 150
/** Long enough for all of its jam to climb out of it, and to be held up. */
export const WINDUP_STEPS = 72
/** In this step of its strike the ball has left it. */
export const LETS_GO = 3
const STRIKE_STEPS = 18
const REST_STEPS = 100
/** It keeps so far aside of the hero, and so far from another one. */
const ASIDE = 4.5 * CELL
const APART = 3.5 * CELL
/** Its bottom is so high over the hero's feet. */
const HIGH = 3.4 * CELL
/** This far over its place, or aside of the hero, its ball would be out of the picture. */
const TOO_HIGH = 1.2 * CELL
const SETTLES = 0.45
const RISES = 0.4
const FARTHEST = 12 * CELL
/** Empty, it sinks until it is as high as this. */
const LOW = 0.5 * CELL
const TOP_SPEED = 3.6
const ACCELERATION = 0.08
const SINKS = 0.09
/** It stays so far under a ceiling, as it holds its ball up there. */
const UNDER = 84

const BALL = { size: 54, damage: 16, gravity: 0.21 }
const BALL_SPEED = 7.5
/** A ball is in the air for at least this long, so that it can be seen, and met. */
const LEAST_FLIGHT = 58

const WIDTH = 194
/** What it has beside its body: its two lids, and the ball that it holds up behind it. */
const LIDS = { behind: 0, up: 108, width: 240, height: 96 }
const HELD = { behind: 54, up: 150, width: 114, height: 120 }
/** A crowned one holds its crown up there too. */
const CROWNED = { ...HELD, up: 168, height: 160 }
/** From this step of its wind-up on, its ball is large enough to be hit. */
const HAS_BALL = 18
const HAS_CROWN = 12

/** A champion is larger, and so is all that it has. */
const partOf = (
  { x, y, facing, width }: Foe,
  { behind, up, width: wide, height }: typeof LIDS,
): Part => {
  const size = width / WIDTH
  const middle = x - facing * behind * size
  return {
    box: {
      left: middle - (wide / 2) * size,
      right: middle + (wide / 2) * size,
      top: y - (up + height / 2) * size,
      bottom: y - (up - height / 2) * size,
    },
    hurts: false,
  }
}

const hasBall = ({ mood, moodSteps, attack, reign }: Foe) =>
  !attack &&
  ((mood === "windup" && moodSteps >= (reign ? HAS_CROWN : HAS_BALL)) ||
    (mood === "strike" && moodSteps <= LETS_GO))

/** How high it wants to be: so high over the hero's feet, but not into a ceiling. */
const heightFor = (foe: Foe, { hero, rooms, at }: Run, high: number) => {
  const roof = ceilingAbove(rooms[at].grid, foe.x, foe.y - foe.height)
  return Math.max(roof + foe.height + UNDER, hero.y - high)
}

/** Flaps to a place beside the hero, and as high as it is told to. */
const flapTo = (foe: Foe, run: Run, high: number, acceleration: number) => {
  const side = foe.x < run.hero.x ? -1 : 1
  // Those that were here first are nearer, so that no two are in one place.
  const before = run.rooms[run.at].foes.filter(
    ({ kind, id, x }) =>
      kind === foe.kind && id < foe.id && x < run.hero.x === side < 0,
  )
  const x = run.hero.x + side * (ASIDE + before.length * APART)
  const y = heightFor(foe, run, high)
  flyBy(foe, x - foe.x, y - foe.y, TOP_SPEED, acceleration)
}

/** Whether its ball would be out of the picture up here. */
const isTooHigh = (foe: Foe, run: Run) =>
  heightFor(foe, run, HIGH) - foe.y > TOO_HIGH

const isLow = (foe: Foe, run: Run) =>
  foe.y - heightFor(foe, run, HIGH) > HIGH * 0.1

/** All of it has to be in the picture, with the ball that it holds up. */
const isInPlace = (foe: Foe, run: Run) =>
  Math.abs(foe.x - run.hero.x) <= FARTHEST &&
  !isTooHigh(foe, run) &&
  hasClearWay(foe, run)

const fling = (foe: Foe, run: Run) => {
  const { hero } = run
  const { x, distance } = wayToHero(foe, run)
  const steps = Math.max(LEAST_FLIGHT, distance / BALL_SPEED)
  const roof = ceilingAbove(run.rooms[run.at].grid, foe.x, foe.y - foe.height)
  const y = Math.max(roof + BALL.size + 8, foe.y - foe.height)
  const down = hero.y - hero.height / 2 - y
  const upBy = (gravity: number) => (gravity * steps) / 2 - down / steps
  const highest = upBy(BALL.gravity) ** 2 / (2 * BALL.gravity)
  // Where there is no room for an arc, it throws it flat.
  const isLow = down > 0 && y - BALL.size - highest < roof
  const gravity = isLow ? (2 * down) / steps ** 2 : BALL.gravity
  launch(run, {
    look: "ball",
    ...BALL,
    gravity,
    x: foe.x,
    y,
    vx: x / steps,
    vy: -upBy(gravity),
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
  width: WIDTH,
  height: 117,
  health: 20,
  weight: 1.4,
  touch: 12,
  gold: 10,
  flies: true,
  shies: 6,
  // Three would share one place in the air, and one corner of the picture.
  enough: 2,
  // Somebody to stand behind.
  goesWith: ["candleback", "crumbailiff", "puddlewick", "buttress"],
  parts: (foe) => [
    partOf(foe, LIDS),
    ...(hasBall(foe) ? [partOf(foe, foe.reign ? CROWNED : HELD)] : []),
  ],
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
        if (
          foe.moodSteps > IDLE_STEPS &&
          (standsFree(foe, run) || foe.moodSteps > WAITS_FOR) &&
          isInPlace(foe, run)
        )
          setMood(foe, "windup")
        break
      }
      case "windup":
        turnToHero(foe, run)
        foe.vx *= 0.9
        // The hero has dropped to a lower floor, and it comes after.
        if (isTooHigh(foe, run)) foe.vy += SETTLES
        // It gathers its jam on its way up, as it flings that from there.
        else if (isLow(foe, run)) foe.vy -= RISES
        foe.vy *= 0.9
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx *= 0.9
        foe.vy *= 0.9
        if (foe.moodSteps === LETS_GO) fling(foe, run)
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
