import type { Foe } from "@/src/sim/foes/foe"
import { CELL, type Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./size"

/*
 * From where a room is seen. The camera is soft, and as still as it can be: it
 * goes only when the hero leaves the middle of the picture, and in a fight only
 * if somebody would be out of sight. A room of one screen is always seen whole.
 */

export type Camera = Readonly<{
  /** The place of the room that is in the middle of the picture. */
  x: number
  y: number
  scale: number
  /**
   * How far the eye leans to the side. The ground stays where it is, and what is
   * behind it moves a little.
   */
  leanX: number
  leanY: number
}>

/** The hero may go so far from where the camera looks before it follows. */
const LOOSE = { x: 70, y: 150 }
/** Under the hero there is less to see than above it. */
const ABOVE = 90
/** It looks ahead of the hero, more so when it runs. */
const AHEAD = 110
const AHEAD_BY_SPEED = 9
const AHEAD_SPEED = 0.03
/** In a fight the hero may go as near to the edge as this. */
const FIGHT_EDGE = { x: 420, y: 250 }
/** Nearer than this it never comes to the edge, however fast it is. */
const LEAST_EDGE = { x: 230, y: 170 }
/** How stiff the springs are that hold it. Both come to rest without a swing. */
const STIFF = 0.0072
const STIFF_IN_FIGHT = 0.0036
const SCALE_SPEED = 0.022

/** Scales, by how much room there is around the hero. */
const HALL_SCALE = 0.86
const NOOK_SCALE = 1.14
/** Foes farther away than this don't count. */
const FIGHT_REACH = 1500
const LEAST_FIGHT_SCALE = 0.84
const FIGHT_BORDER = 200

const LEAN = { x: 130, y: 70 }
const LEAN_SPEED = 0.035

const clamp = (value: number, from: number, to: number) =>
  from > to ? (from + to) / 2 : Math.max(from, Math.min(to, value))

type Size = Readonly<{ width: number; height: number }>
export const sizeOfRoom = (grid: Grid): Size => ({
  width: grid[0].length * CELL,
  height: grid.length * CELL,
})

/** Puts the middle where nothing outside of the room is seen. */
const inside = (at: { x: number; y: number }, scale: number, room: Size) => {
  const wide = STAGE_WIDTH / 2 / scale
  const high = STAGE_HEIGHT / 2 / scale
  return {
    x: clamp(at.x, wide, room.width - wide),
    y: clamp(at.y, high, room.height - high),
  }
}

/** How many cells are free from a place on, one way. */
const freeFrom = (
  grid: Grid,
  column: number,
  row: number,
  right: number,
  down: number,
) => {
  let steps = 0
  while (
    steps < 40 &&
    (grid[row + down * steps]?.[column + right * steps] ?? "solid") !== "solid"
  ) {
    steps += 1
  }
  return steps
}

/** Wider in a great hall, closer in a nook. */
const scaleAt = (grid: Grid, x: number, y: number) => {
  const column = Math.floor(x / CELL)
  const row = Math.floor(y / CELL)
  const up = freeFrom(grid, column, row, 0, -1)
  const wide =
    freeFrom(grid, column, row, -1, 0) + freeFrom(grid, column, row, 1, 0)
  if (up >= 12 && wide >= 26) return HALL_SCALE
  if (up <= 6 && wide <= 16) return NOOK_SCALE
  return 1
}

type Body = Readonly<{ x: number; y: number; height: number }>
const middleOf = ({ x, y, height }: Body) => ({ x, y: y - height / 2 })

/** All that a fight is about: the hero, and the foes that are near. */
const foesAround = (hero: Body, foes: readonly Foe[]) => {
  const here = middleOf(hero)
  return foes.filter((foe) => {
    const { x, y } = middleOf(foe)
    return Math.hypot(x - here.x, y - here.y) < FIGHT_REACH
  })
}

/** As close to `at` as it can be with the hero away from the edges. */
const withHero = (
  at: { x: number; y: number },
  hero: { x: number; y: number },
  scale: number,
  edge: { x: number; y: number },
) => {
  const wide = STAGE_WIDTH / 2 / scale - edge.x
  const high = STAGE_HEIGHT / 2 / scale - edge.y
  return {
    x: clamp(at.x, hero.x - wide, hero.x + wide),
    y: clamp(at.y, hero.y - high, hero.y + high),
  }
}

export const createCamera = () => {
  let now: Camera = {
    x: STAGE_WIDTH / 2,
    y: STAGE_HEIGHT / 2,
    scale: 1,
    leanX: 0,
    leanY: 0,
  }
  let was = now
  let speed = { x: 0, y: 0 }
  let ahead = 0
  let shown: { run: Run; at: number } | null = null

  const goalOf = (run: Run, room: Size) => {
    const { grid, foes } = run.rooms[run.at]
    const hero = middleOf(run.hero)
    /** So small that nothing outside of the room is ever seen. */
    const least = Math.max(STAGE_WIDTH / room.width, STAGE_HEIGHT / room.height)
    const isOneScreen = room.width <= STAGE_WIDTH && room.height <= STAGE_HEIGHT
    if (isOneScreen) {
      return { x: room.width / 2, y: room.height / 2, scale: 1, isFight: false }
    }
    const near = foesAround(run.hero, foes)
    if (near.length === 0) {
      const at = {
        x: hero.x + ahead,
        y: hero.y - ABOVE,
      }
      const scale = Math.max(least, scaleAt(grid, hero.x, hero.y))
      const loose = {
        x: clamp(now.x, at.x - LOOSE.x, at.x + LOOSE.x),
        y: clamp(now.y, at.y - LOOSE.y, at.y + LOOSE.y),
      }
      return { ...inside(loose, scale, room), scale, isFight: false }
    }
    const all = [hero, ...near.map(middleOf)]
    const across = all.map(({ x }) => x)
    const down = all.map(({ y }) => y)
    const left = Math.min(...across)
    const right = Math.max(...across)
    const top = Math.min(...down)
    const bottom = Math.max(...down)
    const isBoss = run.at === run.castle.boss
    const fitting = Math.min(
      STAGE_WIDTH / (right - left + FIGHT_BORDER * 2),
      STAGE_HEIGHT / (bottom - top + FIGHT_BORDER * 2),
    )
    const scale = Math.max(
      least,
      clamp(fitting, LEAST_FIGHT_SCALE, isBoss ? 1.04 : 1),
    )
    const middle = { x: (left + right) / 2, y: (top + bottom) / 2 }
    const wide = STAGE_WIDTH / 2 / scale - FIGHT_BORDER
    const high = STAGE_HEIGHT / 2 / scale - FIGHT_BORDER
    // It stays where it is, as long as all of them are seen from there.
    const slackX = Math.max(0, wide - (right - left) / 2)
    const slackY = Math.max(0, high - (bottom - top) / 2)
    const still = {
      x: clamp(now.x, middle.x - slackX, middle.x + slackX),
      y: clamp(now.y, middle.y - slackY, middle.y + slackY),
    }
    const at = withHero(still, hero, scale, FIGHT_EDGE)
    return { ...inside(at, scale, room), scale, isFight: true }
  }

  return {
    step(run: Run) {
      const { grid } = run.rooms[run.at]
      const room = sizeOfRoom(grid)
      const { hero } = run
      const isNew = shown?.run !== run || shown.at !== run.at
      if (isNew) {
        shown = { run, at: run.at }
        ahead = hero.facing * AHEAD
        speed = { x: 0, y: 0 }
      }
      was = now
      const wanted = hero.facing * AHEAD + hero.vx * AHEAD_BY_SPEED
      ahead += (wanted - ahead) * AHEAD_SPEED
      if (isNew) now = { ...now, x: hero.x + ahead, y: hero.y - ABOVE }
      const goal = goalOf(run, room)
      const lean = {
        x: clamp((hero.x - goal.x) / (STAGE_WIDTH / 2), -1, 1) * LEAN.x,
        y: clamp((hero.y - goal.y) / (STAGE_HEIGHT / 2), -1, 1) * LEAN.y,
      }
      if (isNew) {
        const { x, y, scale } = goal
        now = { x, y, scale, leanX: lean.x, leanY: lean.y }
        was = now
        return
      }
      const stiff = goal.isFight ? STIFF_IN_FIGHT : STIFF
      const damp = 2 * Math.sqrt(stiff)
      speed = {
        x: speed.x + (goal.x - now.x) * stiff - speed.x * damp,
        y: speed.y + (goal.y - now.y) * stiff - speed.y * damp,
      }
      const scale = now.scale + (goal.scale - now.scale) * SCALE_SPEED
      const kept = withHero(
        { x: now.x + speed.x, y: now.y + speed.y },
        middleOf(hero),
        scale,
        LEAST_EDGE,
      )
      now = {
        ...inside(kept, scale, room),
        scale,
        leanX: now.leanX + (lean.x - now.leanX) * LEAN_SPEED,
        leanY: now.leanY + (lean.y - now.leanY) * LEAN_SPEED,
      }
    },
    /** Between the last step and the one before it. */
    at(alpha: number): Camera {
      const between = (key: keyof Camera) =>
        was[key] + (now[key] - was[key]) * alpha
      return {
        x: between("x"),
        y: between("y"),
        scale: between("scale"),
        leanX: between("leanX"),
        leanY: between("leanY"),
      }
    },
  }
}
