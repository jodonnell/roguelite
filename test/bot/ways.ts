import { doorPassed } from "@/src/sim/doors"
import { CELL, cellAt, hasSpikes } from "@/src/sim/grid"
import { createHero, stepHero } from "@/src/sim/hero"
import { heroes } from "@/src/sim/heroes"
import type { Ledge } from "@/src/sim/furniture/piece"
import { NO_INPUT } from "@/src/sim/input"
import { type RoomName, rooms } from "@/src/sim/rooms"
import {
  type Door,
  gridWith,
  type Plan,
  readPicture,
  type RoomTemplate,
} from "@/src/sim/rooms/template"
import { createRoom } from "@/src/sim/room"
import type { Stats } from "@/src/sim/stats"
import { newRun } from "../sim/play"
import { holdOn, keyOf, ledgesNow } from "./ledges"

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

const TRIES = ([1, -1, 0] as const).flatMap((way) =>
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

const attempt = (
  plan: Plan,
  /** What the furniture has to stand on. */
  ledges: readonly Ledge[],
  x: number,
  y: number,
  { way, after, turnAt, jump, down }: (typeof TRIES)[number],
) => {
  const hero = createHero(x, y, SLOW)
  hero.isGrounded = true
  let extra = 0
  for (let step = 0; step < LONGEST_TRY; step += 1) {
    const now = step < turnAt ? way : after
    const input = {
      ...NO_INPUT,
      left: now < 0,
      right: now > 0,
      jump,
      down: down && step < turnAt,
    }
    const wasGrounded = hero.isGrounded
    stepHero(hero, SLOW, input, plan.grid, [])
    holdOn(ledges, hero, SLOW, wasGrounded)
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

const findWays = (plan: Plan, ledges: readonly Ledge[]): Ways => {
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
    for (const what of TRIES) {
      const found = attempt(plan, ledges, x, y, what)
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
        best = Math.min(best, steps[spot] + aside / SLOW.speed)
      }
      return best
    },
  }
}

const ledgesAtRest = (
  plan: Plan,
  furniture: RoomTemplate["furniture"],
): Ledge[] => {
  const run = newRun()
  run.rooms[run.at] = createRoom(plan, plan.doors, 0, furniture)
  return ledgesNow(run)
}

const known = new Map<string, Ways>()

/** With the furniture as it is now, or else as it is when nobody has touched it. */
export const waysThrough = (room: RoomName, now?: readonly Ledge[]): Ways => {
  const { furniture }: RoomTemplate = rooms[room]
  const key = now ? `${room} ${keyOf(now)}` : room
  const found = known.get(key)
  if (found) return found
  const plan = readPicture(rooms[room])
  const open = { ...plan, grid: gridWith(plan, plan.doors) }
  const ways = findWays(open, now ?? ledgesAtRest(open, furniture))
  known.set(key, ways)
  return ways
}
