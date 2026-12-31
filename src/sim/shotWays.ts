import type { Direction } from "./body"
import { hitBack } from "./chick"
import type { Foe } from "./foes/foe"
import { CELL, cellAt, type Grid, isSlope, SLOPES } from "./grid"
import { launch, type Shot, type ShotLook } from "./shots"
import { walkTo } from "./slopes"
import type { Run } from "./state"

/*
 * What some shots do that others don't: some spill, some bounce, some keep to the
 * floor, and one can be hit back.
 */

/** Burning wax that has come down lies there for so long. */
const PUDDLE_SIZE = 44
const PUDDLE_STEPS = 150
/** What is left of a bounce in the next. */
const BOUNCINESS = 0.96
const LEAST_BOUNCE = 9.5
/** A ball that is hit goes back so much faster, and hits so much harder. */
const BACK_SPEED = 2.3
const BACK_PART = 2.5

const gridOf = ({ rooms, at }: Run) => rooms[at].grid

/** How high the ground is that this place is in, or null if it isn't in any. */
const groundAt = (grid: Grid, x: number, y: number): number | null => {
  const column = Math.floor(x / CELL)
  const row = Math.floor(y / CELL)
  const lineIn = (at: number) => {
    const cell = cellAt(grid, column, at)
    if (!isSlope(cell)) return null
    const [left, right] = SLOPES[cell]
    return at * CELL + left + (right - left) * (x / CELL - column)
  }
  const line = lineIn(row)
  if (line !== null) return y < line ? null : line
  if (cellAt(grid, column, row) !== "solid") return null
  if (cellAt(grid, column, row - 1) === "solid") return null
  return lineIn(row - 1) ?? row * CELL
}

/** A shot has gone into something solid. */
export const meetWall = (run: Run, shot: Shot) => {
  if (shot.look !== "drop" || shot.vy <= 0 || shot.isFriendly) return
  const floor = groundAt(gridOf(run), shot.x, shot.y - shot.height / 2)
  if (floor === null) return
  launch(run, {
    look: "puddle",
    size: PUDDLE_SIZE,
    damage: 12,
    gravity: 0,
    x: shot.x,
    y: floor,
    vx: 0,
    vy: 0,
    lasts: PUDDLE_STEPS,
  })
}

/** Has a shot that can bounce do so as soon as it touches the floor. */
const bounce = (run: Run, shot: Shot) => {
  if (!shot.bounces || shot.vy <= 0) return
  const floor = groundAt(gridOf(run), shot.x, shot.y)
  if (floor === null) return
  shot.y = floor
  shot.vy = -Math.max(LEAST_BOUNCE, shot.vy * BOUNCINESS)
  shot.bounces -= 1
  run.events.push({ type: "bounced", x: shot.x, y: shot.y })
}

/** What a shot does besides flying. Tells whether it is still there. */
export const goItsWay = (run: Run, shot: Shot): boolean => {
  bounce(run, shot)
  if (shot.look !== "gust") return true
  // It keeps to the ground, up and down slopes, and ends where that does.
  const floor = walkTo(gridOf(run), { x: shot.wasX, y: shot.y }, shot.x)
  if (floor !== null) shot.y = floor
  return floor !== null
}

/** So fast it goes back, and what it does there, as a part of a blow. */
const BATTED_SPEED = 23
const BATTED: Partial<Record<ShotLook, number>> = { pillow: 1, quill: 0.35 }

/** Bats a pillow or a quill back at whoever is nearest. */
const bat = (run: Run, shot: Shot, part: number) => {
  const wayTo = ({ x, y, height }: Foe) => {
    const right = x - shot.x
    const down = y - height / 2 - (shot.y - shot.height / 2)
    return { right, down, far: Math.hypot(right, down) || 1 }
  }
  const up = { right: 0, down: -1, far: 1 }
  const { right, down, far } = run.rooms[run.at].foes
    .map(wayTo)
    .reduce((a, b) => (a !== up && a.far < b.far ? a : b), up)
  Object.assign(shot, {
    isFriendly: true,
    age: 0,
    gravity: 0,
    vx: (right / far) * BATTED_SPEED,
    vy: (down / far) * BATTED_SPEED,
    damage: run.stats.damage * part,
  })
}

/** Sends a shot back to where it came from, if that is possible. */
export const sendBack = (
  run: Run,
  shot: Shot,
  way: Direction = run.hero.facing,
): boolean => {
  if (shot.look === "chick") return hitBack(run, shot)
  const part = BATTED[shot.look]
  if (part) bat(run, shot, part)
  else if (shot.look === "ball") {
    Object.assign(shot, {
      isFriendly: true,
      age: 0,
      gravity: 0,
      bounces: 0,
      vx: way * Math.abs(shot.vx) * BACK_SPEED,
      vy: 0,
      damage: run.stats.damage * BACK_PART,
    })
  } else return false
  run.events.push({
    type: "sentBack",
    x: shot.x,
    y: shot.y - shot.height / 2,
    direction: way,
  })
  return true
}
