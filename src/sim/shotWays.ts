import type { Direction } from "./body"
import { hitBack } from "./chick"
import { mightOf } from "./finds/harm"
import { type Foe, foeWith } from "./foes/foe"
import {
  CELL,
  cellAt,
  type Grid,
  isSlope,
  isStoneAt,
  isThin,
  SLOPES,
} from "./grid"
import { isOver, panY, scalesIn, sideOf } from "./foes/hundredwightHeft"
import { SPILLS } from "./foes/butlerflyTray"
import { knockHoop } from "./foes/hundredwightRing"
import { hop } from "./foes/mothball"
import { lordShotOf } from "./lords/shots"
import { tell } from "./furniture/piece"
import { payBack, sendHeirloomBack } from "./hunter/coins"
import { launch, type Shot, type ShotLook } from "./shots"
import { walkTo } from "./slopes"
import type { Run } from "./state"
import { WEED } from "./weeds"

/*
 * What some shots do that others don't: some spill, some bounce, some keep to the
 * floor, and one can be hit back.
 */

/** Burning wax that has come down lies there for so long. */
const PUDDLE = { look: "puddle", size: 44, damage: 12, lasts: 150 } as const
/** A stone from the ceiling is in the way of whoever runs. */
const RUBBLE = { look: "rubble", size: 60, damage: 0, lasts: 560 } as const
/** And a chip of a bell sticks in the floor. */
const SHARD = { look: "shard", size: 46, damage: 9, lasts: 540 } as const
/** What is left of a bounce in the next. */
const BOUNCINESS = 0.96
const LEAST_BOUNCE = 9.5
/** A ball of ink falls more slowly, and so this is as high for it. */
const BALL_BOUNCE = 7.7
/** A ball that is hit goes back so much faster, and hits so much harder. */
const BACK_SPEED = 2.8
const BACK_PART = 2.5
/** Any other shot that is cut goes back like this, for those who can do that. */
const RETURN_SPEED = 1.6
const LEAST_RETURN = 16
const RETURN_PART = 0.6
const RETURN_STEPS = 60
const HOME_SPEED = 24

/** What Dame Treble sings. It can be hit back at her. */
export const SUNG: readonly ShotLook[] = ["quaver", "squeal"]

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

/** What comes down here lies on the floor from then on. */
const lieDown = (
  run: Run,
  { x, y, height, thrower }: Shot,
  what: Readonly<{
    look: ShotLook
    size: number
    damage: number
    lasts: number
    waits?: number
  }>,
) => {
  const floor = groundAt(gridOf(run), x, y - height / 2)
  if (floor === null) return
  launch(run, { ...what, gravity: 0, x, y: floor, vx: 0, vy: 0, thrower })
}

/** Has a pip take root on a ledge, if it falls onto one. Tells whether it does. */
const takeRoot = (run: Run, shot: Shot): boolean => {
  const { x, y, wasY, vy, thrower } = shot
  const row = Math.floor(y / CELL)
  if (vy <= 0 || wasY > row * CELL) return false
  if (!isThin(cellAt(gridOf(run), Math.floor(x / CELL), row))) return false
  launch(run, { ...WEED, gravity: 0, x, y: row * CELL, vx: 0, vy: 0, thrower })
  return true
}

/** A shot has gone into something solid. */
export const meetWall = (run: Run, shot: Shot) => {
  if (shot.vy <= 0 || shot.isFriendly) return
  const { look } = shot
  if (look === "drop") lieDown(run, shot, PUDDLE)
  if (look === "masonry") lieDown(run, shot, RUBBLE)
  if (look === "pip") lieDown(run, shot, WEED)
  if (look === "broth" || look === "pudding") {
    for (const { aside, ...spill } of SPILLS[look])
      lieDown(run, { ...shot, x: shot.x + aside }, spill)
  }
  if (look === "chip") lieDown(run, shot, SHARD)
  if (look === "florin") payBack(run, shot)
}

/** Has a shot that can bounce do so as soon as it touches the floor. */
const bounce = (run: Run, shot: Shot) => {
  if (!shot.bounces || shot.vy <= 0) return
  const floor = groundAt(gridOf(run), shot.x, shot.y)
  if (floor === null) return
  shot.y = floor
  const least = shot.look === "ball" ? BALL_BOUNCE : LEAST_BOUNCE
  shot.vy = -Math.max(least, shot.vy * BOUNCINESS)
  shot.bounces -= 1
  run.events.push({ type: "bounced", x: shot.x, y: shot.y })
}

/** A wave that still has it in it rolls back from a wall. */
const turnAtWall = (run: Run, shot: Shot) => {
  const { x, y, vx, width, height } = shot
  const front = x + (Math.sign(vx) * width) / 2
  if (!shot.bounces || !isStoneAt(gridOf(run), front, y - height / 2)) return
  shot.bounces -= 1
  shot.vx = -vx
  run.events.push({ type: "bounced", x: front, y })
}

/** Little weights lie down in a pan of the great scales, where they count, for so long. */
const LIES_STEPS = 420
const lieInPan = (run: Run, shot: Shot) => {
  const scales = scalesIn(run)
  if (!scales || shot.isDown || shot.isFriendly || shot.vy <= 0) return
  const side = sideOf(shot.x)
  const top = panY(scales, side)
  if (!isOver(shot.x, side) || shot.wasY > top + 1 || shot.y < top) return
  Object.assign(shot, { isDown: true, gravity: 0, vx: 0, vy: 0, y: top })
  shot.lasts = shot.age + LIES_STEPS
  tell(run, scales, "clinks", { x: shot.x, y: top })
}

/** What a shot does besides flying. Tells whether it is still there. */
export const goItsWay = (run: Run, shot: Shot): boolean => {
  bounce(run, shot)
  if (shot.look === "wave") turnAtWall(run, shot)
  if (shot.look === "pip") return !takeRoot(run, shot)
  if (shot.look === "ounce") lieInPan(run, shot)
  if (shot.look === "mothball") hop(run, shot)
  if (!["gust", "crown", "pin"].includes(shot.look)) return true
  // It keeps to the ground, up and down slopes, and ends where that does.
  const floor = walkTo(gridOf(run), { x: shot.wasX, y: shot.y }, shot.x)
  if (floor !== null) shot.y = floor
  return floor !== null
}

/** So fast it goes back. What it does there, lords say of their own shots: see `lords/`. */
const BATTED_SPEED = 23

/** Bats a pillow, a honk, a quill or a note back at whoever is nearest. */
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
    waits: 0,
    lasts: undefined,
    isDown: false,
    vx: (right / far) * BATTED_SPEED,
    vy: (down / far) * BATTED_SPEED,
    damage: run.stats.damage * part,
  })
}

/** A clapper flies home to its bell, whichever way it is hit. */
const sendHome = (run: Run, shot: Shot): boolean => {
  const { foes } = run.rooms[run.at]
  const crab = foes.find(({ kind }) => kind === "tollcrab")
  if (!crab) return false
  const direction = crab.x < shot.x ? -1 : 1
  Object.assign(shot, {
    isFriendly: true,
    age: 0,
    lasts: undefined,
    drift: 0,
    vx: direction * HOME_SPEED,
  })
  const y = shot.y - shot.height / 2
  run.events.push({ type: "sentBack", x: shot.x, y, direction })
  return true
}

/** Straight along, or up at who has flung it, if that is still there. */
const wayBack = (run: Run, shot: Shot, way: Direction) => {
  const foe = foeWith(run, shot.by)
  if (!foe) {
    // One that came straight down would hang in the air otherwise.
    const speed = Math.max(BATTED_SPEED, Math.abs(shot.vx) * BACK_SPEED)
    return { vx: way * speed, vy: 0 }
  }
  const right = foe.x - shot.x
  const down = foe.y - foe.height / 2 - (shot.y - shot.height / 2)
  const far = Math.hypot(right, down) || 1
  return { vx: (right / far) * BATTED_SPEED, vy: (down / far) * BATTED_SPEED }
}

/** Sends a shot back to where it came from, if that is possible. */
export const sendBack = (
  run: Run,
  shot: Shot,
  way: Direction = run.hero.facing,
): boolean => {
  if (shot.look === "chick") return hitBack(run, shot)
  if (shot.look === "clapper") return sendHome(run, shot)
  if (shot.look === "heirloom") return sendHeirloomBack(run, shot)
  // On its way back already, it can't be turned any more.
  if (shot.look === "hoot" && shot.isEcho) return false
  const part = lordShotOf(shot.look)?.batted
  if (part) bat(run, shot, part)
  else if (shot.look === "hoop") knockHoop(run, shot)
  else if (shot.look === "hoot") shot.isFriendly = true
  else if (shot.look === "ball") {
    Object.assign(shot, {
      isFriendly: true,
      age: 0,
      gravity: 0,
      bounces: 0,
      ...wayBack(run, shot, way),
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

/** Has a shot that was cut fly back at whoever is there. */
export const returnShot = (
  run: Run,
  shot: Shot,
  way: Direction = run.hero.facing,
) => {
  Object.assign(shot, {
    isFriendly: true,
    isLight: true,
    seeks: true,
    age: 0,
    gravity: 0,
    drift: 0,
    waits: 0,
    bounces: 0,
    lasts: RETURN_STEPS,
    vx: way * Math.max(LEAST_RETURN, Math.abs(shot.vx) * RETURN_SPEED),
    vy: 0,
    damage: mightOf(run) * RETURN_PART,
  })
  const y = shot.y - shot.height / 2
  run.events.push({ type: "sentBack", x: shot.x, y, direction: way })
}
