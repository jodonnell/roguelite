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

export const PUDDLES = 7
/** One more puddle after so many steps, this far from the last. */
export const SPILL_EVERY = 5
const PUDDLE_STEP = 58
export const PUDDLE_SIZE = 44
const PUDDLE_STEPS = 210

const placeOfPuddle = (foe: Foe, i: number, way: Direction) =>
  foe.x + way * (foe.width / 2 + PUDDLE_SIZE / 2 + i * PUDDLE_STEP)

/** Wax runs along the floor: it doesn't get past where one place has none. */
const puddleAt = (grid: Grid, foe: Foe, count: number, way: Direction) => {
  const x = placeOfPuddle(foe, count, way)
  const y = walkTo(grid, foe, x)
  return y === null ? null : { x, y }
}

/** The places that will burn. */
export const willBurn = (foe: Foe, grid: Grid) => {
  return Array.from({ length: PUDDLES }, (_, i) =>
    puddleAt(grid, foe, i, foe.facing),
  ).filter((place) => place !== null)
}

export const spill = (foe: Foe, run: Run, count: number, way: Direction) => {
  const place = puddleAt(run.rooms[run.at].grid, foe, count, way)
  if (!place) return
  launch(run, {
    look: "puddle",
    size: PUDDLE_SIZE,
    damage: 16,
    gravity: 0,
    ...place,
    vx: 0,
    vy: 0,
    lasts: PUDDLE_STEPS,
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
 * A candle as tall as a door. It bows, and its wax runs out before it, where the floor
 * burns for a while. Get behind it.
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
  // They throw and run, while the floor burns.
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
      case "strike": {
        foe.vx = 0
        const count = foe.moodSteps / SPILL_EVERY - 1
        if (count >= PUDDLES) setMood(foe, "rest")
        else if (Number.isInteger(count)) spill(foe, run, count, foe.facing)
        break
      }
      case "rest":
        foe.vx = 0
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
