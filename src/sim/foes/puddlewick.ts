import { sinOf } from "@/src/sim/angles"
import type { Box, Direction } from "@/src/sim/body"
import { CELL, ceilingAbove, type Grid } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, patrol, seesHeroAhead, setMood } from "./foe"
import { turnBackAtOthers } from "./walkAround"

/** It leans over its foot first, and then drags that after it, so far each time. */
export const HEAVE_STEPS = 46
const HEAVE = 46
/** For this part of a heave only its body goes ahead, and its foot stays. */
export const LEANS_FOR = 0.55
const SIGHT = 560
const IDLE_STEPS = 40
/** It melts, heaves all that up on its head, and holds it there. */
export const WINDUP_STEPS = 74
/** In so many steps before it lets go, its flame draws in: always the same. */
export const LAST_SIGN = 11
export const REST_STEPS = 100
/** For so long its head is stuck in its own wax. Then it gets up, and has to melt no more. */
export const STUCK_STEPS = 46

/** So many steps after it has gone over, its wax is on the floor, and runs out. */
export const POURS_AT = 5
const STRIKE_STEPS = 24
/** One wave of it, as fast as this, which a jump clears, and then it has set. */
export const WAX_SIZE = 44
const WAX_SPEED = 8.5
const WAX_STEPS = 41

const startOfWax = (foe: Foe, way: Direction) =>
  foe.x + way * (foe.width / 2 + WAX_SIZE / 2)

/** Has the wave of its wax run out before it. */
export const spill = (foe: Foe, run: Run, way: Direction) => {
  const x = startOfWax(foe, way)
  // It doesn't get past where one place has no floor.
  const y = walkTo(run.rooms[run.at].grid, foe, x)
  if (y === null) return
  launch(run, {
    look: "puddle",
    size: WAX_SIZE,
    damage: 16,
    gravity: 0,
    x,
    y,
    vx: way * WAX_SPEED,
    vy: 0,
    lasts: WAX_STEPS,
  })
}

/** How far its upper half gets out over its foot, behind it and ahead, and over its height. */
type Lean = readonly [back: number, ahead: number, over: number]
const UPRIGHT: Lean = [44, 70, 10]
/** So long it takes until both of its arms are up. */
const ARMS_UP = 38
const HEAVING: Lean = [92, 94, 64]
const HEAVED: Lean = [182, 24, 64]
const BOWED: Lean = [76, 148, 0]
const SLUMPED: Lean = [56, 72, 0]

const leanOf = ({ mood, moodSteps, attack }: Foe): Lean => {
  if (mood === "windup") return moodSteps < ARMS_UP || attack ? HEAVING : HEAVED
  if (mood === "strike") return moodSteps < POURS_AT ? [150, 150, 64] : BOWED
  if (mood === "rest") return moodSteps < STUCK_STEPS + 10 ? BOWED : SLUMPED
  return UPRIGHT
}

/** Where its upper half is, which can be hit too while it leans out over its foot. */
const headOf = (foe: Foe): Box => {
  const { x, y, width, height, facing } = foe
  const [back, ahead, over] = leanOf(foe)
  const [left, right] = facing > 0 ? [back, ahead] : [ahead, back]
  return {
    left: x - width / 2 - left,
    right: x + width / 2 + right,
    top: y - height - over,
    bottom: y - height * 0.3,
  }
}

/** How fast its foot goes in this step of a heave. */
const heaveSpeed = (moodSteps: number) => {
  const part = (moodSteps % HEAVE_STEPS) / HEAVE_STEPS
  if (part < LEANS_FOR) return 0
  const pull = sinOf(((part - LEANS_FOR) / (1 - LEANS_FOR)) * Math.PI)
  return (HEAVE * pull * Math.PI) / (2 * HEAVE_STEPS * (1 - LEANS_FOR))
}

/** So much air it needs over its feet, to heave all of its wax up there. */
const AIR = 5.2 * CELL
const fits = (grid: Grid, x: number, y: number) =>
  y - ceilingAbove(grid, x, y - CELL) >= AIR

/**
 * A candle taller than a door. It melts, heaves all of that up on its head, and bows: one
 * wave of hot wax runs out before it, and is over. Jump that, or get behind it.
 */
export const puddlewick: FoeKind = {
  name: "Puddlewick",
  mark: "w",
  width: 84,
  height: 232,
  health: 40,
  weight: 1.6,
  touch: 16,
  gold: 11,
  // They throw and run, while its wax does.
  goesWith: ["sloshpot", "candleback", "yolkel"],
  fits,
  parts: (foe) => [{ box: headOf(foe), hurts: false }],
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    switch (foe.mood) {
      case "idle":
        turnBackAtOthers(foe, run)
        patrol(foe, grid, heaveSpeed(foe.moodSteps))
        if (foe.moodSteps > IDLE_STEPS && seesHeroAhead(foe, run, SIGHT))
          setMood(foe, "windup")
        break
      case "windup":
        foe.vx = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = 0
        if (foe.moodSteps === POURS_AT) spill(foe, run, foe.facing)
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        foe.vx = 0
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
