import type { Direction } from "./body"
import { CELL, cellAt, isThin } from "./grid"
import { launch, type Shot } from "./shots"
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

const cellUnder = (run: Run, x: number, y: number) =>
  cellAt(run.rooms[run.at].grid, Math.floor(x / CELL), Math.floor(y / CELL))

/** Where the floor is that a shot has just gone into, or null if it is a wall. */
const floorAt = (run: Run, { x, y, height, vy }: Shot): number | null => {
  const middle = y - height / 2
  const top = Math.floor(middle / CELL) * CELL
  const isFloor = vy > 0 && cellUnder(run, x, top - 1) !== "solid"
  return isFloor ? top : null
}

/** A shot has gone into something solid. */
export const meetWall = (run: Run, shot: Shot) => {
  const floor = floorAt(run, shot)
  if (floor === null || shot.look !== "drop") return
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
  const row = Math.floor(shot.y / CELL)
  if (cellUnder(run, shot.x, shot.y) !== "solid") return
  if (cellUnder(run, shot.x, row * CELL - 1) === "solid") return
  shot.y = row * CELL
  shot.vy = -Math.max(LEAST_BOUNCE, shot.vy * BOUNCINESS)
  shot.bounces -= 1
  run.events.push({ type: "bounced", x: shot.x, y: shot.y })
}

/** What a shot does besides flying. Tells whether it is still there. */
export const goItsWay = (run: Run, shot: Shot): boolean => {
  bounce(run, shot)
  if (shot.look !== "gust") return true
  const under = cellUnder(run, shot.x, shot.y + 1)
  return under === "solid" || isThin(under)
}

/** Sends a shot back to where it came from, if that is possible. */
export const sendBack = (run: Run, shot: Shot): boolean => {
  if (shot.look !== "ball") return false
  const way: Direction = run.hero.facing
  Object.assign(shot, {
    isFriendly: true,
    age: 0,
    gravity: 0,
    bounces: 0,
    vx: way * Math.abs(shot.vx) * BACK_SPEED,
    vy: 0,
    damage: run.stats.damage * BACK_PART,
  })
  run.events.push({
    type: "sentBack",
    x: shot.x,
    y: shot.y - shot.height / 2,
    direction: way,
  })
  return true
}
