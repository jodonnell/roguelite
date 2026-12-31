import { boxOf, isClear } from "@/src/sim/body"
import { isAtTrick } from "@/src/sim/champions/champion"
import { foes } from "@/src/sim/foes"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import {
  around,
  farOf,
  isInside,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"
import { catchPrize } from "./prize"

/** For so long it sleeps between two snores, breathes in, and blows. */
const SLEEP_STEPS = 130
const WINDUP_STEPS = 58
const HASTE_STEPS = 34
export const BLOW_STEPS = 120
const REST_STEPS = 30
/** It takes so long until it blows with all its might. */
const SWELL_STEPS = 10

/** How far it pushes in a step who walks, who is in the air, and foes. */
const PUSH = 2.6
const CARRY = 6.5
const FOE_PUSH = 2.4
const STEADY_WEIGHT = 5
/** Nobody falls faster on it, unless it is a plunge. */
const SINK = 3
/** Stone is a shelter from it for so far. */
const LEE = 4.5 * CELL

/** A slate is this large, flies so high over where it lies, and so fast. */
export const SLATE = { half: 38, high: 13 }
const LIFTS = 8
const SLATE_SPEED = 13
const NOSE = 58

type Slate = Readonly<{
  x: number
  y: number
  isFlying: boolean
  /** Where it breaks, or leaves the place of the wind. */
  end: number
  isBroken: boolean
}>

const homeOf = ([column, row]: readonly [number, number]) => ({
  x: (column + 0.5) * CELL,
  y: (row + 1) * CELL - SLATE.high,
})

/** Where each slate comes to its end: at the next chimney, or at the end of the room. */
const endsIn = ({ box, plan, way }: Trap, grid: Grid) =>
  (plan.loose ?? []).map((cell) => {
    const { x, y } = homeOf(cell)
    const edge = way > 0 ? box.right : box.left
    let end = x
    while (
      (edge - end) * way > SLATE.half + SLATE_SPEED &&
      !isStoneAt(grid, end + way * (SLATE.half + SLATE_SPEED), y - LIFTS)
    ) {
      end += way * SLATE_SPEED
    }
    return end
  })

export const slatesOf = (trap: Trap): Slate[] =>
  (trap.plan.loose ?? []).map((cell, i) => {
    const { x, y } = homeOf(cell)
    const end = trap.order[i] ?? x
    const flown = trap.mood === "strike" ? trap.moodSteps * SLATE_SPEED : 0
    const isBroken = trap.mood === "strike" && flown >= Math.abs(end - x)
    return {
      x: isBroken ? end : x + trap.way * flown,
      y: trap.mood === "strike" ? y - LIFTS : y,
      isFlying: trap.mood === "strike" && !isBroken,
      end,
      isBroken,
    }
  })

/** Whether there is stone close by between a place and the wind. */
export const isSheltered = (
  grid: Grid,
  way: number,
  x: number,
  y: number,
): boolean => {
  for (let far = CELL / 2; far <= LEE; far += CELL / 2) {
    if (isStoneAt(grid, x - way * far, y)) return true
  }
  return false
}

type Blown = Pick<Hero, "x" | "y" | "height"> & Parameters<typeof isClear>[0]
const push = (body: Blown, grid: Grid, by: number) => {
  body.x += by
  if (!isClear(body, grid)) body.x -= by
}
const isInWind = ({ way }: Trap, grid: Grid, { x, y, height }: Blown) =>
  !isSheltered(grid, way, x, y - height / 2)

const blow = (trap: Trap, run: Run) => {
  const { hero } = run
  const { grid, foes: here } = run.rooms[run.at]
  const might = Math.min(1, trap.moodSteps / SWELL_STEPS) * trap.way
  const isFree = hero.move !== "plunge" && hero.move !== "dash"
  if (isFree && isInside(run, trap.box) && isInWind(trap, grid, hero)) {
    push(hero, grid, might * (hero.isGrounded ? PUSH : CARRY))
    if (!hero.isGrounded) hero.vy = Math.min(SINK, hero.vy)
  }
  for (const foe of here) {
    const { left, right, top, bottom } = boxOf(foe)
    const { box } = trap
    const isIn =
      left > box.left &&
      right < box.right &&
      bottom > box.top &&
      top < box.bottom
    const isSteady = isAtTrick(foe) || foes[foe.kind].weight >= STEADY_WEIGHT
    if (isIn && !isSteady && isInWind(trap, grid, foe)) {
      push(foe, grid, might * FOE_PUSH)
    }
  }
}

/**
 * The north wind is asleep up here, and snores. As it breathes out, it blows along all
 * that isn't behind a chimney, and loose slates fly. Whoever jumps then is carried
 * across the roofs. A blow on its nose has it sneeze.
 */
export const snore: TrapKind = {
  name: "North Wind, Asleep",
  damage: 11,
  foeDamage: 24,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps } = trap
    if (trap.order.length === 0) {
      trap.order = endsIn(trap, run.rooms[run.at].grid)
    }
    catchPrize(trap, run)
    const breathe = (next: "windup" | "strike" | "rest" | "idle") =>
      turnTo(trap, run, next, 0, farOf(trap))
    switch (mood) {
      case "idle":
        if (moodSteps >= SLEEP_STEPS) breathe("windup")
        break
      case "windup":
        trap.at = Math.min(1, moodSteps / WINDUP_STEPS)
        if (moodSteps < WINDUP_STEPS) break
        breathe("strike")
        break
      case "strike":
        trap.at = Math.max(0, 1 - moodSteps / BLOW_STEPS)
        blow(trap, run)
        if (moodSteps >= BLOW_STEPS) breathe("rest")
        break
      case "rest":
        if (moodSteps >= REST_STEPS) breathe("idle")
        break
    }
  },
  harms: (trap) =>
    slatesOf(trap)
      .filter(({ isFlying }) => isFlying)
      .map(({ x, y }) => around(x, y, SLATE.half, SLATE.high)),
  handles(trap) {
    const { x, y } = farOf(trap)
    return [around(x, y, NOSE)]
  },
  onBlow(trap, run) {
    const from = WINDUP_STEPS - HASTE_STEPS
    const isComing = trap.mood === "windup" && trap.moodSteps >= from
    if (trap.mood === "strike" || isComing) return true
    turnTo(trap, run, "windup", from, farOf(trap))
    return true
  },
}
