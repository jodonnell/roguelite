import type { Direction } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero } from "./foe"

/** Its mat goes so far to both sides of its crumb, if the floor does. */
const MAT_REACH = 4 * CELL
const STANDS_OVER_MAT = 2 * CELL
/** From here on it comes nearer, to look at whoever is there. */
const NOTICES = 11 * CELL
const PACE_SPEED = 2.6
const HOME_SPEED = 5.5
/** It keeps this far from who is on its mat, and from the edges of it. */
const NEAR = 1.9 * CELL
/** And this far from who is beside it, out of reach of a sword. */
const FAR = 3.7 * CELL
const FROM_EDGE = 0.7 * CELL
const IDLE_STEPS = 30
const WINDUP_STEPS = 38
const REST_STEPS = 46
/** It comes home at least this far before it is itself again. */
const HOME_AGAIN = 0.4 * CELL

export const PIN_SIZE = 46
const PIN_SPEED = 11
/** The pin is this far before it when it lets go. */
const PIN_FROM = 62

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

/** As it falls, the pin slips out of its hands, and lies there for so long. */
const LOOSE_STEPS = 44
const LOOSE_DAMAGE = 13
const LOOSE_FOR = 110

/** Then that rolls at the hero, over the edge of the mat and on. */
const letSlip = (foe: Foe, run: Run) => {
  if (foe.attack === "lost") return
  const way = run.hero.x < foe.x ? -1 : 1
  launch(run, {
    look: "pin",
    size: PIN_SIZE,
    damage: LOOSE_DAMAGE,
    gravity: 0,
    x: foe.x,
    y: matAt(foe, run.rooms[run.at].grid, foe.x),
    vx: way * PIN_SPEED,
    vy: 0,
    waits: LOOSE_STEPS,
    lasts: LOOSE_FOR,
  })
}

/**
 * A pork pie that guards a crumb. It cares for nobody but who stands on its mat, and
 * rolls its pin at them: to the edge, and back again. Jump in behind it, and throw it
 * off: without its mat it is lost. Felled with the pin in its hands, it lets that slip.
 */
export const crumbailiff: FoeKind = {
  name: "Crumbailiff",
  mark: "r",
  width: 88,
  height: 84,
  health: 38,
  weight: 1.1,
  touch: 15,
  gold: 12,
  // They make heroes go where they shouldn't.
  goesWith: ["sloshpot", "biter"],
  // It bowls with that one: see `pairs/skittles.ts`.
  bestWith: ["sloshpot"],
  isHarmless: ({ attack }) => attack === "lost",
  lastAct: letSlip,
  parts: ({ mood, attack, aimX, aimY }) =>
    mood === "strike" && attack === "roll"
      ? [
          {
            box: {
              left: aimX - PIN_SIZE / 2,
              right: aimX + PIN_SIZE / 2,
              top: aimY - PIN_SIZE,
              bottom: aimY,
            },
            hurts: true,
            isHard: true,
          },
        ]
      : [],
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
        const away = isOnMat ? NEAR : FAR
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
