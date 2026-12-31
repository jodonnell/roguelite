import type { Box, Direction } from "@/src/sim/body"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  around,
  farOf,
  isInside,
  tell,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

const WINDUP_STEPS = 60
const HASTE_STEPS = 24
const REST_STEPS = 70
const SPEED = 10
/** For so long one may stand on the line before the whistle blows. */
const PATIENCE_STEPS = 6
/** The line runs this far inside of the edge of its place. */
export const INSET = 44
export const CARS = 3
export const CAR = 108
const HALF = 40
/** The wagons have silver in them, and lose some of it at each blow. */
const SILVER = 18
const HANDFULS = 6

type Spot = Readonly<{
  x: number
  y: number
  /** Which way the line goes on there. */
  right: number
  down: number
}>

/** The four sides of the line, from its upper left corner on, with the clock. */
const lineOf = ({ box }: Pick<Trap, "box">) => {
  const wide = box.right - box.left - 2 * INSET
  const high = box.bottom - box.top - 2 * INSET
  return { wide, high, round: 2 * (wide + high) }
}

export const roundOf = (trap: Pick<Trap, "box">) => lineOf(trap).round

/** The place that is so far along the line from its upper left corner. */
export const spotOn = (trap: Pick<Trap, "box">, far: number): Spot => {
  const { wide, high, round } = lineOf(trap)
  const { left, right, top, bottom } = trap.box
  const at = ((far % round) + round) % round
  if (at < wide)
    return { x: left + INSET + at, y: top + INSET, right: 1, down: 0 }
  if (at < wide + high) {
    const y = top + INSET + at - wide
    return { x: right - INSET, y, right: 0, down: 1 }
  }
  if (at < 2 * wide + high) {
    const x = right - INSET - (at - wide - high)
    return { x, y: bottom - INSET, right: -1, down: 0 }
  }
  const y = bottom - INSET - (at - 2 * wide - high)
  return { x: left + INSET, y, right: 0, down: -1 }
}

/** Where the engine stands in its station: on the upper side, or on the lower. */
const stationOf = (trap: Pick<Trap, "box" | "plan">) => {
  const { wide, high } = lineOf(trap)
  if (!trap.plan.far) return CARS * CAR
  const { x, y } = farOf(trap as Trap)
  const along = x - trap.box.left - INSET
  const isAbove = y < (trap.box.top + trap.box.bottom) / 2
  return isAbove ? along : wide + high + (wide - along)
}

/** Its engine and its wagons, when it is so far from its station. */
export const carsOf = (
  trap: Pick<Trap, "box" | "plan">,
  at: number,
): readonly Spot[] => {
  const station = stationOf(trap)
  return Array.from({ length: CARS }, (_, i) =>
    spotOn(trap, station + at - i * CAR),
  )
}

/** Which of its cars goes first now. */
const frontOf = ({ way }: Trap) => (way > 0 ? 0 : CARS - 1)

const isOnLine = (trap: Trap, run: Run) => {
  const { hero } = run
  const { box } = trap
  if (!isInside(run, box) || !hero.isGrounded) return false
  return hero.y === box.bottom
}

const leave = (trap: Trap, run: Run, way: Direction, from = 0) => {
  trap.way = way
  trap.count = 0
  turnTo(trap, run, "windup", from, carsOf(trap, trap.at)[frontOf(trap)])
}

const spill = (trap: Trap, run: Run, { x, y }: Spot) => {
  if (trap.isSpent) return
  trap.order.push(1)
  trap.isSpent = trap.order.length >= HANDFULS
  scatterGold(run, SILVER, x, y)
  tell(trap, run, "prize", { x, y })
}

/**
 * A toy train that runs round the room. It leaves when somebody stands on the line, or
 * when it is struck, goes round once, and is back in its station. A blow on its front
 * turns it round, and one on a wagon has that lose some of the silver in it.
 */
export const express: TrapKind = {
  name: "Nursery Express",
  damage: 14,
  foeDamage: 24,
  windup: WINDUP_STEPS,
  again: 60,
  tosses: 11,
  act(trap, run) {
    const { mood, moodSteps } = trap
    switch (mood) {
      case "idle":
        trap.count = isOnLine(trap, run) ? trap.count + 1 : 0
        if (trap.count > PATIENCE_STEPS) leave(trap, run, trap.plan.way ?? 1)
        break
      case "windup":
        if (moodSteps < WINDUP_STEPS) break
        turnTo(trap, run, "strike", 0, carsOf(trap, trap.at)[frontOf(trap)])
        break
      case "strike": {
        const round = roundOf(trap)
        trap.at += trap.way * SPEED
        // It is home at 0, and at each whole round from there.
        const isHome =
          trap.way > 0
            ? trap.at >= round || (trap.wasAt < 0 && trap.at >= 0)
            : trap.at <= -round || (trap.wasAt > 0 && trap.at <= 0)
        if (!isHome) break
        trap.at = trap.wasAt = 0
        turnTo(trap, run, "rest", 0, carsOf(trap, 0)[0])
        break
      }
      case "rest":
        if (moodSteps >= REST_STEPS) turnTo(trap, run, "idle")
        break
    }
  },
  harms: (trap) => carsOf(trap, trap.at).map(({ x, y }) => around(x, y, HALF)),
  handles: (trap): Box[] =>
    carsOf(trap, trap.at).map(({ x, y }) => around(x, y, HALF)),
  onBlow(trap, run, { handle, direction }) {
    const car = carsOf(trap, trap.at)[handle]
    if (trap.mood === "strike" && handle === frontOf(trap)) {
      trap.way = trap.way > 0 ? -1 : 1
      return true
    }
    if (handle > 0) spill(trap, run, car)
    if (trap.mood !== "idle") return true
    // Away from whoever struck it.
    const along = car.right * direction
    const way = along === 0 ? (trap.plan.way ?? 1) : along > 0 ? 1 : -1
    leave(trap, run, way, WINDUP_STEPS - HASTE_STEPS)
    return true
  },
}
