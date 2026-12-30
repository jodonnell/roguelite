import {
  type Body,
  createBody,
  type Direction,
  dropThrough,
  moveBody,
} from "./body"
import type { GameEvent } from "./events"
import type { Grid } from "./grid"
import { type Input, NO_INPUT } from "./input"
import type { Stats } from "./stats"

/*
 * How the hero moves. Speeds are in pixels per step, and times in steps.
 */

/** The body is narrower than the picture, so that near misses miss. */
const HERO_WIDTH = 56
const HERO_HEIGHT = 126

const GROUND_ACCELERATION = 1.7
const GROUND_BRAKING = 2.2
const AIR_ACCELERATION = 1.2
const AIR_BRAKING = 0.7

const JUMP_SPEED = 21
const AIR_JUMP_SPEED = 18.5
const RISE_GRAVITY = 1
const FALL_GRAVITY = 1.35
const MAX_FALL_SPEED = 23
/** At the top of a held jump, gravity is weaker: there is time to aim. */
const APEX_SPEED = 2.5
const APEX_GRAVITY = 0.5
/** What is left of the speed upwards when the jump key is let go. */
const JUMP_CUT = 0.42

/** For how long a jump still works after running off a ledge. */
export const COYOTE_STEPS = 6
/** For how long a press waits until it can be done. */
export const JUMP_WAIT_STEPS = 8
const DASH_WAIT_STEPS = 6

/** For how long a hit hero is thrown back, and does nothing else. */
const HURT_STEPS = 16

const DASH_STEPS = 12
const DASH_SPEED = 23
/** From the start of a dash to the next one. */
const DASH_REST_STEPS = 32

type Move = "free" | "dash" | "hurt"

export type Hero = Body & {
  facing: Direction
  health: number
  /** Steps for which nothing can hurt it. */
  safeSteps: number
  /** What it is doing, and for how many steps. */
  move: Move
  moveSteps: number
  /** The buttons of the last step, to tell a press from a hold. */
  held: Input
  /** Steps for which a press is still waiting to be done. */
  jumpWait: number
  dashWait: number
  /** Steps in which it can still jump as if it stood. */
  coyote: number
  /** It rises by a jump that letting go of the key cuts short. */
  isJumping: boolean
  airJumps: number
  dashes: number
  dashRest: number
}

export const createHero = (x: number, y: number, stats: Stats): Hero => ({
  ...createBody(x, y, HERO_WIDTH, HERO_HEIGHT),
  facing: 1,
  health: stats.health,
  safeSteps: 0,
  move: "free",
  moveSteps: 0,
  held: NO_INPUT,
  jumpWait: 0,
  dashWait: 0,
  coyote: 0,
  isJumping: false,
  airJumps: stats.airJumps,
  dashes: stats.dashes,
  dashRest: 0,
})

const countDown = (steps: number) => Math.max(0, steps - 1)

/** Notes what was pressed, so that it is done as soon as it can be. */
export const readInput = (hero: Hero, input: Input) => {
  const isPressed = (key: keyof Input) => input[key] && !hero.held[key]
  if (isPressed("jump")) hero.jumpWait = JUMP_WAIT_STEPS
  if (isPressed("dash")) hero.dashWait = DASH_WAIT_STEPS
  hero.held = input
}

export const startMove = (hero: Hero, move: Move) => {
  hero.move = move
  hero.moveSteps = 0
}

/** What it gets back by standing. */
const refresh = (hero: Hero, stats: Stats) => {
  hero.airJumps = stats.airJumps
  hero.dashes = stats.dashes
}

const approach = (value: number, target: number, change: number) =>
  value < target
    ? Math.min(target, value + change)
    : Math.max(target, value - change)

const run = (hero: Hero, stats: Stats) => {
  const way = Number(hero.held.right) - Number(hero.held.left)
  if (way > 0) hero.facing = 1
  if (way < 0) hero.facing = -1
  const isSpeedingUp = way !== 0
  const change = hero.isGrounded
    ? isSpeedingUp
      ? GROUND_ACCELERATION
      : GROUND_BRAKING
    : isSpeedingUp
      ? AIR_ACCELERATION
      : AIR_BRAKING
  // Turning round brakes and speeds up at once, so that it isn't sluggish.
  const isTurning = isSpeedingUp && hero.vx * way < 0
  hero.vx = approach(
    hero.vx,
    way * stats.speed,
    isTurning ? change + GROUND_BRAKING : change,
  )
}

const jump = (hero: Hero, grid: Grid, events: GameEvent[]) => {
  if (hero.jumpWait === 0) return
  const { x, y } = hero
  if (hero.isGrounded && hero.held.down && dropThrough(hero, grid)) {
    hero.jumpWait = 0
    hero.coyote = 0
    return
  }
  if (hero.isGrounded || hero.coyote > 0) {
    hero.vy = -JUMP_SPEED
    events.push({ type: "jump", x, y })
  } else if (hero.airJumps > 0) {
    hero.airJumps -= 1
    hero.vy = -AIR_JUMP_SPEED
    events.push({ type: "airJump", x, y })
  } else return
  hero.jumpWait = 0
  hero.coyote = 0
  hero.isGrounded = false
  hero.isJumping = true
}

const cutJump = (hero: Hero) => {
  if (!hero.isJumping) return
  if (hero.vy >= 0) hero.isJumping = false
  else if (!hero.held.jump) {
    hero.vy *= JUMP_CUT
    hero.isJumping = false
  }
}

const applyGravity = (hero: Hero) => {
  const isAtApex =
    !hero.isGrounded && hero.held.jump && Math.abs(hero.vy) < APEX_SPEED
  const gravity = isAtApex
    ? APEX_GRAVITY
    : hero.vy < 0
      ? RISE_GRAVITY
      : FALL_GRAVITY
  hero.vy = Math.min(MAX_FALL_SPEED, hero.vy + gravity)
}

const tryDash = (hero: Hero, events: GameEvent[]) => {
  if (hero.dashWait === 0 || hero.dashes === 0 || hero.dashRest > 0) return
  if (hero.held.left !== hero.held.right) {
    hero.facing = hero.held.right ? 1 : -1
  }
  hero.dashWait = 0
  hero.dashes -= 1
  hero.dashRest = DASH_REST_STEPS
  hero.isJumping = false
  startMove(hero, "dash")
  events.push({ type: "dash", x: hero.x, y: hero.y, direction: hero.facing })
}

const dash = (hero: Hero, stats: Stats) => {
  hero.vx = hero.facing * DASH_SPEED
  hero.vy = 0
  if (hero.moveSteps < DASH_STEPS) return
  startMove(hero, "free")
  hero.vx = hero.facing * stats.speed
}

const MOVES: Record<
  Move,
  (hero: Hero, stats: Stats, grid: Grid, events: GameEvent[]) => void
> = {
  dash,
  hurt(hero) {
    if (hero.moveSteps >= HURT_STEPS) startMove(hero, "free")
  },
  free(hero, stats, grid, events) {
    run(hero, stats)
    jump(hero, grid, events)
    cutJump(hero)
    tryDash(hero, events)
  },
}

const move = (hero: Hero, grid: Grid, stats: Stats, events: GameEvent[]) => {
  const wasGrounded = hero.isGrounded
  if (hero.move !== "dash") applyGravity(hero)
  moveBody(hero, grid)
  if (hero.isGrounded) {
    hero.coyote = COYOTE_STEPS
    refresh(hero, stats)
    if (!wasGrounded) events.push({ type: "land", x: hero.x, y: hero.y })
  } else hero.coyote = countDown(hero.coyote)
}

export const stepHero = (
  hero: Hero,
  stats: Stats,
  input: Input,
  grid: Grid,
  events: GameEvent[],
) => {
  hero.jumpWait = countDown(hero.jumpWait)
  hero.dashWait = countDown(hero.dashWait)
  readInput(hero, input)
  hero.moveSteps += 1
  hero.safeSteps = countDown(hero.safeSteps)
  hero.dashRest = countDown(hero.dashRest)
  MOVES[hero.move](hero, stats, grid, events)
  move(hero, grid, stats, events)
}
