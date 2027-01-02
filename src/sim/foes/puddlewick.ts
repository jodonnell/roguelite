import type { Box, Direction } from "@/src/sim/body"
import type { Grid } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  type Mood,
  patrol,
  seesHeroAhead,
  setMood,
} from "./foe"

const WADDLE_SPEED = 1.1
const SIGHT = 560
const IDLE_STEPS = 40
const WINDUP_STEPS = 50
const REST_STEPS = 80

/** So many steps after it has gone over, its wax is on the floor, and runs out. */
export const POURS_AT = 5
const STRIKE_STEPS = 40
/** One wave of it, as fast as this, which a jump clears, and then it has set. */
export const WAX_SIZE = 44
const WAX_SPEED = 8.5
const WAX_STEPS = 42
/** Where it will run is told in panes this far apart. */
const PANE = 58
const PANES = 7

const startOfWax = (foe: Foe, way: Direction) =>
  foe.x + way * (foe.width / 2 + WAX_SIZE / 2)

/** Wax runs along the floor: it doesn't get past where one place has none. */
const waxAt = (grid: Grid, foe: Foe, count: number, way: Direction) => {
  const x = startOfWax(foe, way) + way * count * PANE
  const y = walkTo(grid, foe, x)
  return y === null ? null : { x, y }
}

/** The places that its wax will run over. */
export const willBurn = (foe: Foe, grid: Grid) => {
  return Array.from({ length: PANES }, (_, i) =>
    waxAt(grid, foe, i, foe.facing),
  ).filter((place) => place !== null)
}

/** Has the wave of its wax run out before it. */
export const spill = (foe: Foe, run: Run, way: Direction) => {
  const place = waxAt(run.rooms[run.at].grid, foe, 0, way)
  if (!place) return
  launch(run, {
    look: "puddle",
    size: WAX_SIZE,
    damage: 16,
    gravity: 0,
    ...place,
    vx: way * WAX_SPEED,
    vy: 0,
    lasts: WAX_STEPS,
  })
}

/** So far its upper half and its arms get out over its foot, behind it and ahead. */
const LEANS: Readonly<Record<Mood, readonly [number, number]>> = {
  idle: [18, 20],
  windup: [58, 44],
  strike: [44, 92],
  rest: [40, 88],
}

/** Where its upper half is, which can be hit too while it leans out over its foot. */
const headOf = ({ x, y, width, height, facing, mood }: Foe): Box => {
  const [back, ahead] = LEANS[mood]
  const [left, right] = facing > 0 ? [back, ahead] : [ahead, back]
  return {
    left: x - width / 2 - left,
    right: x + width / 2 + right,
    top: y - height,
    bottom: y - height * 0.3,
  }
}

/**
 * A candle as tall as a door. It bows, and one wave of hot wax runs out before it, and is
 * over. Jump that, or get behind it.
 */
export const puddlewick: FoeKind = {
  name: "Puddlewick",
  mark: "w",
  width: 64,
  height: 176,
  health: 30,
  weight: 1.6,
  touch: 16,
  gold: 11,
  // They throw and run, while its wax does.
  goesWith: ["sloshpot", "candleback", "yolkel"],
  parts: (foe) => [{ box: headOf(foe), hurts: false }],
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    switch (foe.mood) {
      case "idle":
        patrol(foe, grid, WADDLE_SPEED)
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
