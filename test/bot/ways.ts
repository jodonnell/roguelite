import { doorPassed } from "@/src/sim/doors"
import type { Piece } from "@/src/sim/furniture/piece"
import { CELL, cellAt, hasSpikes, isStoneAt } from "@/src/sim/grid"
import { createHero, type Hero, stepHero } from "@/src/sim/hero"
import { NO_INPUT } from "@/src/sim/input"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type RoomName, rooms } from "@/src/sim/rooms"
import {
  gridWith,
  type Plan,
  readPicture,
  type RoomTemplate,
  trapsOf,
} from "@/src/sim/rooms/template"
import { createTraps } from "@/src/sim/stepTraps"
import { createRoom } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { holdOnLedges, ledgesOf } from "@/src/sim/stepFurniture"
import type { Stats } from "@/src/sim/stats"
import { plain } from "../sim/movers"
import { newRun } from "../sim/play"
import { standAt, type Trip, triesFrom } from "../sim/rooms/tries"

/*
 * All the ways through a room, found by trying out real jumps, as the tests of the
 * rooms do. They are kept as a net of spots to stand on, and how many steps it
 * takes from one to the next, so that a bot knows the way to wherever it wants.
 */

/** Spots this near to each other are one. */
const APART = 30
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

/** The top of a hero's head, or just about. */
const PLAIN = createHero(0, 0, heroes.bellguard.stats)
const HEAD = PLAIN.height - 2

/** From the middle of a hero to where its feet end. */
const FOOT = PLAIN.width / 2

const NO_RIDE = { x: 0, y: 0 }

type Ground = Parameters<typeof triesFrom>[0]

/** As far as anybody gets, with a jump and a dash, for one who finds no other way. */
const dashesFrom = (
  { stats, plan, hold, touchesSpikes }: Ground,
  { x, y }: Readonly<{ x: number; y: number }>,
): Trip[] =>
  [1, -1].flatMap((way) =>
    [10, 18, 26].map((dashAt) => {
      const hero = createHero(x, y, stats)
      hero.isGrounded = true
      let isPricked = false
      let door = -1
      let steps = 0
      while (door < 0 && steps < 300 && (steps < 6 || !hero.isGrounded)) {
        const wasGrounded = hero.isGrounded
        const input = {
          ...NO_INPUT,
          left: way < 0,
          right: way > 0,
          jump: true,
          dash: steps === dashAt,
        }
        stepHero(hero, stats, input, plan.grid, [])
        hold(hero, wasGrounded)
        door = doorPassed(plan.doors, hero)
        if (door < 0) isPricked ||= touchesSpikes(hero)
        steps += 1
      }
      const isDown = door < 0 && hero.isGrounded
      return {
        door: door < 0 ? null : door,
        stop: isDown ? { x: hero.x, y: hero.y } : null,
        steps,
        isPricked,
      }
    }),
  )

/** As high as a basic jump gets, for sure. */
const JUMP_RISE = 190

const riseAt = (stats: Stats, { grid }: Plan, x: number, y: number) => {
  const { height } = createHero(x, y, stats)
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
  stats: Stats,
  plan: Plan,
  { furniture }: RoomTemplate,
  pieces?: readonly Piece[],
  hasDashes = false,
): Ways => {
  const run = newRun()
  const room = createRoom(plan, plan.doors, 0, furniture)
  if (pieces) room.pieces = pieces.map((piece) => ({ ...piece }))
  run.rooms[run.at] = room
  // Nothing moves them here.
  const ledges = ledgesOf(run)
  const ground = {
    stats,
    plan,
    /** Its furniture at rest may hold the hero. */
    hold(hero: Hero, wasGrounded: boolean) {
      run.hero = hero
      holdOnLedges(run, wasGrounded, NO_RIDE, ledges)
    },
    touchesSpikes({ x, y, width }: Hero) {
      return hasSpikes(plan.grid, x - width / 2, x + width / 2, y - 1)
    },
  }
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
    return spots.push({ x, y, rise: riseAt(stats, plan, x, y), back: [] }) - 1
  }
  for (const door of plan.doors) {
    const { x, y } = standAt(stats, plan, door)
    numberOf(x, y)
  }
  // The list grows as it is gone through.
  for (let from = 0; from < spots.length; from += 1) {
    const { x, y } = spots[from]
    const best = new Map<number, number>()
    const trips = triesFrom(ground, { x, y })
    if (hasDashes) trips.push(...dashesFrom(ground, { x, y }))
    for (const trip of trips) {
      const { door, stop } = trip
      const steps = trip.steps + (trip.isPricked ? SPIKES_STEPS : 0)
      if (door !== null) {
        const known = exits[door].get(from) ?? Infinity
        exits[door].set(from, Math.min(known, steps))
        continue
      }
      if (!stop) continue
      const to = numberOf(stop.x, stop.y)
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
        const all = steps[spot] + aside / stats.speed + hole
        if (all < best && isOpen(plan, x, spots[spot].x, y)) best = all
      }
      return best
    },
  }
}

const known = new Map<string, Ways>()

const planOf = (room: RoomName): Plan => {
  const plan = readPicture(rooms[room])
  const grid = gridWith(plan, plan.doors)
  createTraps(trapsOf(rooms[room]), grid)
  return { ...plan, grid }
}

/**
 * The ways of a hero by its own jumps: one that floats lands elsewhere than one that
 * drops, and wouldn't find the places of another. All of the furniture is where it is
 * at first.
 */
export const waysThrough = (room: RoomName, hero: HeroName): Ways => {
  const key = `${room} ${hero}`
  const { stats } = plain(hero)
  const ways = known.get(key) ?? findWays(stats, planOf(room), rooms[room])
  known.set(key, ways)
  return ways
}

/** With dashes, and with the furniture, the floor and the leaves as they are now. */
export const waysNow = ({ castle, rooms: all, at, heir }: Run): Ways => {
  const { template } = castle.rooms[at]
  const { pieces, siege } = all[at]
  const grid = all[at].grid.map((cells) => [...cells])
  // Gates open again.
  for (const { column, row, was } of siege?.bars ?? []) grid[row][column] = was
  const plan = { ...planOf(template), grid }
  return findWays(plain(heir.hero).stats, plan, rooms[template], pieces, true)
}
