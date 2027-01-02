import type { Direction } from "@/src/sim/body"
import { CELL, ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, type Part, setMood, turnToHero } from "./foe"

/** Its mat goes so far to both sides of its crumb, if the floor does. */
const MAT_REACH = 4.5 * CELL
const STANDS_OVER_MAT = 2 * CELL
/** From here on it comes nearer, to look at whoever is there. */
const NOTICES = 11 * CELL
const PACE_SPEED = 2.2
const HOME_SPEED = 5.5
/** It keeps this far from who is on its mat, and from the edges of it. */
const NEAR = 3.1 * CELL
/** And this far from who is beside it, out of reach of a sword. */
const FAR = 4.5 * CELL
const FROM_EDGE = 0.7 * CELL
const IDLE_STEPS = 30
export const WINDUP_STEPS = 64
const REST_STEPS = 62
/** It is still larger than itself for so long as it throws. */
const SWINGS_FOR = 14
/** It comes home at least this far before it is itself again. */
const HOME_AGAIN = 0.4 * CELL

export const PIN_SIZE = 50
const PIN_SPEED = 7.8
/** The pin is this far before it when it lets go. */
const PIN_FROM = 112

type Mat = Readonly<{ left: number; right: number }>

/** The floor that it holds to be its own. */
export const matOf = ({ homeX, homeY, height }: Foe, grid: Grid): Mat => {
  const home = { x: homeX, y: homeY }
  const edge = (way: Direction) => {
    let last = homeX
    for (let far = CELL / 2; far <= MAT_REACH; far += CELL / 2) {
      const x = homeX + way * far
      const floor = walkTo(grid, home, x)
      if (floor === null || isStoneAt(grid, x, floor - height / 2)) break
      last = x
    }
    return last
  }
  return { left: edge(-1), right: edge(1) }
}

/** How high its mat lies at a place. */
export const matAt = ({ homeX, homeY }: Foe, grid: Grid, x: number) =>
  walkTo(grid, { x: homeX, y: homeY }, x) ?? homeY

const isTrespassing = (foe: Foe, { hero, rooms, at }: Run, mat: Mat) => {
  if (hero.x < mat.left || hero.x > mat.right) return false
  const over = matAt(foe, rooms[at].grid, hero.x) - hero.y
  return over > -2 && over < STANDS_OVER_MAT
}

const isOff = (foe: Foe, grid: Grid, { left, right }: Mat, by = 0) =>
  foe.x < left + by ||
  foe.x > right - by ||
  Math.abs(foe.y - matAt(foe, grid, foe.x)) > CELL / 2

/** Walks to a place on its mat, and stands there. */
const paceTo = (foe: Foe, x: number, { left, right }: Mat) => {
  const from = Math.min(FROM_EDGE, (right - left) / 2)
  const to = Math.max(left + from, Math.min(right - from, x))
  foe.vx = Math.max(-PACE_SPEED, Math.min(PACE_SPEED, to - foe.x))
}

/** Sends the pin to the edge of the mat and back. Tells whether it is back. */
const roll = (foe: Foe, grid: Grid, mat: Mat): boolean => {
  const from = foe.x + foe.facing * PIN_FROM
  const edge = foe.facing > 0 ? mat.right : mat.left
  const way = Math.max(0, (edge - from) * foe.facing)
  const gone = foe.moodSteps * PIN_SPEED
  foe.aimX = from + foe.facing * Math.max(0, way - Math.abs(way - gone))
  foe.aimY = matAt(foe, grid, foe.aimX)
  return gone >= 2 * way
}

/**
 * It gets far larger than itself as it winds up: its lid stands open, and its pin is far
 * behind it. Both can be hit, and do no harm. Ahead it is no nearer than before.
 */
export const spreadOf = (foe: Foe): readonly Part[] => {
  const { mood, moodSteps, x, y, facing, width, height } = foe
  const isSwinging = mood === "strike" && moodSteps < SWINGS_FOR
  if (mood !== "windup" && !isSwinging) return []
  const [back, front] = [x - facing * width * 1.35, x + facing * width * 0.5]
  const box = {
    left: Math.min(back, front),
    right: Math.max(back, front),
    top: y - height * 1.65,
    bottom: y - height * 0.3,
  }
  return [{ box, hurts: false }]
}

/** So much air it needs over its feet, for its lid and its pin. */
const AIR = 4.8 * CELL
const fits = (grid: Grid, x: number, y: number) =>
  y - ceilingAbove(grid, x, y - CELL) >= AIR

/** Where two hold one mat, the second stands so far behind the first. */
const BEHIND = 3.2 * CELL
const isSecond = (foe: Foe, { rooms, at }: Run, { left, right }: Mat) =>
  rooms[at].foes.some(
    ({ kind, id, x, y }) =>
      kind === foe.kind &&
      id < foe.id &&
      x > left - CELL &&
      x < right + CELL &&
      Math.abs(y - foe.y) < CELL,
  )

/**
 * A pork pie, as round as it is high, that guards a crumb. It cares for nobody but who
 * stands on its mat, and rolls its pin at them: to the edge, and back again. Jump that, and
 * hit it while its hands are empty. Thrown off its mat, it is lost.
 */
export const crumbailiff: FoeKind = {
  name: "Crumbailiff",
  mark: "r",
  width: 168,
  height: 184,
  health: 38,
  weight: 1.1,
  touch: 15,
  gold: 12,
  // They make heroes go where they shouldn't.
  goesWith: ["sloshpot", "candleback"],
  // It bowls with that one: see `pairs/skittles.ts`.
  bestWith: ["sloshpot"],
  fits,
  parts(foe) {
    const { mood, attack, aimX, aimY } = foe
    if (mood !== "strike" || attack !== "roll") return spreadOf(foe)
    const across = { left: aimX - PIN_SIZE / 2, right: aimX + PIN_SIZE / 2 }
    const box = { ...across, top: aimY - PIN_SIZE, bottom: aimY }
    return [...spreadOf(foe), { box, hurts: true, isHard: true }]
  },
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    const mat = matOf(foe, grid)
    if (foe.isGrounded && foe.attack !== "lost" && isOff(foe, grid, mat)) {
      foe.attack = "lost"
      setMood(foe, "rest")
    }
    if (foe.attack === "lost") {
      if (!isOff(foe, grid, mat, HOME_AGAIN)) {
        foe.attack = ""
        setMood(foe, "idle")
        return
      }
      if (foe.mood !== "rest") setMood(foe, "rest")
      const away = foe.homeX - foe.x
      // Right under its mat it runs to and fro.
      if (foe.hitWall) foe.facing = foe.facing > 0 ? -1 : 1
      else if (Math.abs(away) > CELL) foe.facing = away < 0 ? -1 : 1
      foe.vx = foe.facing * HOME_SPEED
      return
    }
    switch (foe.mood) {
      case "idle": {
        foe.attack = ""
        const { x } = run.hero
        const isNear = Math.abs(x - foe.x) < NOTICES
        if (isNear) turnToHero(foe, run)
        const isOnMat = isTrespassing(foe, run, mat)
        const away =
          (isOnMat ? NEAR : FAR) + (isSecond(foe, run, mat) ? BEHIND : 0)
        paceTo(foe, isNear ? x - foe.facing * away : foe.homeX, mat)
        if (foe.moodSteps > IDLE_STEPS && isOnMat) {
          foe.attack = "roll"
          setMood(foe, "windup")
        }
        break
      }
      case "windup":
        foe.vx = 0
        if (foe.moodSteps < WINDUP_STEPS) break
        setMood(foe, "strike")
        roll(foe, grid, mat)
        break
      case "strike":
        foe.vx = 0
        if (roll(foe, grid, mat)) setMood(foe, "rest")
        break
      case "rest":
        foe.vx = 0
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
