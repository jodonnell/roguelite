import { doorPassed } from "@/src/sim/doors"
import { CELL, cellAt, hasSpikes, isStoneAt } from "@/src/sim/grid"
import { createHero, stepHero } from "@/src/sim/hero"
import { heroes } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import type { Piece } from "@/src/sim/furniture/piece"
import { type RoomName, rooms } from "@/src/sim/rooms"
import {
  type Door,
  gridWith,
  type Plan,
  readPicture,
  type RoomTemplate,
  trapsOf,
} from "@/src/sim/rooms/template"
import { createTraps } from "@/src/sim/stepTraps"
import { createRoom } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { holdOnLedges } from "@/src/sim/stepFurniture"
import { newRun } from "../sim/play"

/*
 * All the ways through a room, found by trying out real jumps, as the tests of the
 * rooms do. They are kept as a net of spots to stand on, and how many steps it
 * takes from one to the next, so that a bot knows the way to wherever it wants.
 */

/** Every hero can do what the slowest one can. */
const SLOW: Stats = {
  ...heroes.bellguard.stats,
  speed: Math.min(...Object.values(heroes).map(({ stats }) => stats.speed)),
}
/** Spots this near to each other are one. */
const APART = 30
const LONGEST_TRY = 300
/** A way over spikes counts as so many steps more. */
const SPIKES_STEPS = 240
/** Furniture may bridge a hole, so there may be a way over it, but nobody knows. */
const HOLE_STEPS = 60
const FAR_AWAY = 1e6

type Link = { to: number; steps: number }
type Spot = { x: number; y: number; rise: number; back: Link[] }

export type Ways = Readonly<{
  plan: Plan
  /** With how far a jump gets there, before the head meets a ceiling. */
  spots: readonly Readonly<{ x: number; y: number; rise: number }>[]
  /** How many steps it is from each spot to the nearest of these. */
  stepsTo: (goals: ReadonlyMap<number, number>) => Float64Array
  /** Spots from which a door is one try away, and how long that takes. */
  exits: readonly ReadonlyMap<number, number>[]
  /** The steps from a place on the floor, by those from the spots around it. */
  from: (steps: Float64Array, x: number, y: number) => number
}>

type Try = Readonly<{
  way: number
  after: number
  turnAt: number
  jump: boolean
  down: boolean
  dashAt?: number
}>

const TRIES: readonly Try[] = ([1, -1, 0] as const).flatMap((way) =>
  ([way, 0, -way] as const).flatMap((after) =>
    [4, 14, 26].flatMap((turnAt) =>
      [
        { jump: true, down: false },
        { jump: false, down: false },
        { jump: true, down: true },
      ]
        .map((keys) => ({ way, after, turnAt, ...keys }))
        .filter(() => way !== after || turnAt === 4 || way !== 0),
    ),
  ),
)

/** As far as anybody gets, for one who finds no other way. */
const DASHES: readonly Try[] = [1, -1].flatMap((way) =>
  [10, 18, 26].map((dashAt) => ({
    way,
    after: way,
    turnAt: 4,
    jump: true,
    down: false,
    dashAt,
  })),
)

/** The top of a hero's head, or just about. */
const HEAD = createHero(0, 0, SLOW).height - 2

/** From the middle of a hero to where its feet end. */
const FOOT = createHero(0, 0, SLOW).width / 2

const NO_RIDE = { x: 0, y: 0 }

const attempt = (
  plan: Plan,
  /** The room, for its furniture at rest: it may hold the hero. */
  run: Run,
  x: number,
  y: number,
  { way, after, turnAt, jump, down, dashAt }: Try,
) => {
  const hero = createHero(x, y, SLOW)
  hero.isGrounded = true
  run.hero = hero
  let extra = 0
  for (let step = 0; step < LONGEST_TRY; step += 1) {
    const now = step < turnAt ? way : after
    const input = {
      ...NO_INPUT,
      left: now < 0,
      right: now > 0,
      jump,
      down: down && step < turnAt,
      dash: step === dashAt,
    }
    const wasGrounded = hero.isGrounded
    stepHero(hero, SLOW, input, plan.grid, [])
    // Nothing holds a hero that rises.
    if (hero.vy >= 0) holdOnLedges(run, wasGrounded, NO_RIDE)
    const door = doorPassed(plan.doors, hero)
    if (door >= 0) return { door, hero, steps: step + extra }
    const half = hero.width / 2
    if (hasSpikes(plan.grid, hero.x - half, hero.x + half, hero.y - 1)) {
      extra = SPIKES_STEPS
    }
    if (step > turnAt && hero.isGrounded) {
      return { door: -1, hero, steps: step + extra }
    }
  }
  return null
}

const placeAt = (plan: Plan, { box, side }: Door) => {
  const middle = (box.left + box.right) / 2
  if (side === "left") return { x: box.right + CELL, y: box.bottom }
  if (side === "right") return { x: box.left - CELL, y: box.bottom }
  if (side === "bottom") return { x: middle, y: box.top - CELL }
  const hero = createHero(middle, box.bottom + CELL, SLOW)
  while (!hero.isGrounded) stepHero(hero, SLOW, NO_INPUT, plan.grid, [])
  return { x: hero.x, y: hero.y }
}

/** As high as a basic jump gets, for sure. */
const JUMP_RISE = 190

const riseAt = ({ grid }: Plan, x: number, y: number) => {
  const { height } = createHero(x, y, SLOW)
  let row = Math.floor((y - height) / CELL)
  while (cellAt(grid, Math.floor(x / CELL), row) !== "solid" && row > 0)
    row -= 1
  return Math.max(0, Math.min(JUMP_RISE, y - height - (row + 1) * CELL))
}

/** On a slope each place has a height of its own, so it is counted in cells. */
const levelOf = (y: number) =>
  y % CELL === 0 ? y / CELL : Math.round(y / CELL) + 0.5

/** Whether no wall or low ceiling is between two places on the same floor. */
const isOpen = ({ grid }: Plan, from: number, to: number, y: number) => {
  const way = Math.sign(to - from)
  for (let x = from; (to - x) * way > 0; x += way * APART) {
    if (isStoneAt(grid, x, y - HEAD) || isStoneAt(grid, x, y - CELL)) {
      return false
    }
  }
  return true
}

/** Whether there is a hole in the floor between two places on it. */
const hasHole = ({ grid }: Plan, from: number, to: number, y: number) => {
  if (y % CELL !== 0) return false
  const isFloor = (column: number) => cellAt(grid, column, y / CELL) !== "empty"
  // Who stands at an edge may have the middle over the hole already.
  const under = (x: number) =>
    [x - FOOT, x + FOOT].map((at) => Math.floor(at / CELL)).filter(isFloor)
  const [left, right] = [Math.min(from, to), Math.max(from, to)]
  const last = under(right)[0] ?? Math.floor(right / CELL)
  let column = under(left).at(-1) ?? Math.floor(left / CELL)
  while (column < last && isFloor(column)) column += 1
  return column < last
}

const findWays = (
  plan: Plan,
  { furniture }: RoomTemplate,
  pieces?: readonly Piece[],
  tries = TRIES,
): Ways => {
  const run = newRun()
  const room = createRoom(plan, plan.doors, 0, furniture)
  if (pieces) room.pieces = pieces.map((piece) => ({ ...piece }))
  run.rooms[run.at] = room
  const spots: Spot[] = []
  const numbers = new Map<string, number>()
  const levels = new Map<number, number[]>()
  const exits = plan.doors.map(() => new Map<number, number>())
  const numberOf = (x: number, y: number) => {
    const key = `${Math.round(x / APART)},${levelOf(y)}`
    const known = numbers.get(key)
    if (known !== undefined) return known
    numbers.set(key, spots.length)
    const level = levels.get(levelOf(y))
    if (level) level.push(spots.length)
    else levels.set(levelOf(y), [spots.length])
    return spots.push({ x, y, rise: riseAt(plan, x, y), back: [] }) - 1
  }
  for (const door of plan.doors) {
    const { x, y } = placeAt(plan, door)
    numberOf(x, y)
  }
  // The list grows as it is gone through.
  for (let from = 0; from < spots.length; from += 1) {
    const { x, y } = spots[from]
    const best = new Map<number, number>()
    for (const what of tries) {
      const found = attempt(plan, run, x, y, what)
      if (!found) continue
      const { door, hero, steps } = found
      if (door >= 0) {
        const known = exits[door].get(from) ?? Infinity
        exits[door].set(from, Math.min(known, steps))
        continue
      }
      const to = numberOf(hero.x, hero.y)
      if (to !== from) best.set(to, Math.min(best.get(to) ?? Infinity, steps))
    }
    for (const [to, steps] of best) spots[to].back.push({ to: from, steps })
  }
  return {
    plan,
    spots,
    exits,
    stepsTo(goals) {
      const steps = new Float64Array(spots.length).fill(FAR_AWAY)
      const buckets: number[][] = []
      const put = (spot: number, at: number) => {
        if (at >= steps[spot]) return
        steps[spot] = at
        const bucket = buckets[Math.floor(at)]
        if (bucket) bucket.push(spot)
        else buckets[Math.floor(at)] = [spot]
      }
      for (const [spot, at] of goals) put(spot, at)
      for (let at = 0; at < buckets.length; at += 1) {
        for (const spot of buckets[at] ?? []) {
          if (Math.floor(steps[spot]) !== at) continue
          for (const link of spots[spot].back) {
            put(link.to, steps[spot] + link.steps)
          }
        }
      }
      return steps
    },
    from(steps, x, y) {
      let best = FAR_AWAY
      const near = new Set([levelOf(y), Math.round(y / CELL)])
      for (const spot of [...near].flatMap((at) => levels.get(at) ?? [])) {
        const aside = Math.abs(spots[spot].x - x)
        if (aside > 3 * CELL) continue
        const hole = hasHole(plan, x, spots[spot].x, y) ? HOLE_STEPS : 0
        const all = steps[spot] + aside / SLOW.speed + hole
        if (all < best && isOpen(plan, x, spots[spot].x, y)) best = all
      }
      return best
    },
  }
}

const known = new Map<RoomName, Ways>()

const planOf = (room: RoomName): Plan => {
  const plan = readPicture(rooms[room])
  const grid = gridWith(plan, plan.doors)
  createTraps(trapsOf(rooms[room]), grid)
  return { ...plan, grid }
}

/** With all of the furniture where it is at first. */
export const waysThrough = (room: RoomName): Ways => {
  const ways = known.get(room) ?? findWays(planOf(room), rooms[room])
  known.set(room, ways)
  return ways
}

/** With dashes, and with the furniture, the floor and the leaves as they are now. */
export const waysNow = ({ castle, rooms: all, at }: Run): Ways => {
  const { template } = castle.rooms[at]
  const { pieces, siege } = all[at]
  const grid = all[at].grid.map((cells) => [...cells])
  // Gates open again.
  for (const { column, row, was } of siege?.bars ?? []) grid[row][column] = was
  const plan = { ...planOf(template), grid }
  return findWays(plan, rooms[template], pieces, [...TRIES, ...DASHES])
}
