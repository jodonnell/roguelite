import { createHash } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs"
import { threadId } from "node:worker_threads"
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
  trapsOf,
} from "@/src/sim/rooms/template"
import { createTraps } from "@/src/sim/stepTraps"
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

/** What `findNet` finds, as it can be written down. */
type Net = Readonly<{
  spots: Spot[]
  exits: readonly (readonly [spot: number, steps: number])[][]
}>

const findNet = (plan: Plan, ledges: readonly Ledge[]): Net => {
  const spots: Spot[] = []
  const numbers = new Map<string, number>()
  const exits = plan.doors.map(() => new Map<number, number>())
  const numberOf = (x: number, y: number) => {
    const key = `${Math.round(x / APART)},${levelOf(y)}`
    const known = numbers.get(key)
    if (known !== undefined) return known
    numbers.set(key, spots.length)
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
  return { spots, exits: exits.map((spots) => [...spots]) }
}

const waysFrom = (plan: Plan, { spots, exits }: Net): Ways => {
  const levels = new Map<number, number[]>()
  spots.forEach(({ y }, spot) => {
    levels.set(levelOf(y), [...(levels.get(levelOf(y)) ?? []), spot])
  })
  return {
    plan,
    spots,
    exits: exits.map((found) => new Map(found)),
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

/** Ledges that have moved are taken to have moved by whole steps of this. */
const MOVES_BY = 2 * CELL

/**
 * Where ledges are now, but only roughly. So a room with something that always
 * moves has a few ways through it, and not a new one each time that it is asked.
 */
const roughly = (rest: readonly Ledge[], now: readonly Ledge[]): Ledge[] =>
  now.map((ledge, i) => {
    const at = rest[i] ?? ledge
    const round = (by: number) => Math.round(by / MOVES_BY) * MOVES_BY
    const left = at.left + round(ledge.left - at.left)
    const right = left + ledge.right - ledge.left
    return { left, right, y: at.y + round(ledge.y - at.y) }
  })

/**
 * Where nets are written down for the next time, as they take a second each. The
 * name of the folder changes with all that they come from: see `scripts/balance.mjs`.
 */
const FOLDER = process.env.BOT_WAYS

const kept = (key: string, find: () => Net): Net => {
  if (!FOLDER) return find()
  const name = createHash("sha1").update(key).digest("hex")
  const path = `${FOLDER}/${name}.json`
  if (existsSync(path)) return JSON.parse(readFileSync(path, "utf8")) as Net
  const net = find()
  mkdirSync(FOLDER, { recursive: true })
  // Others may write or read the same one just now.
  const own = `${path}.${process.pid}.${threadId}`
  writeFileSync(own, JSON.stringify(net))
  renameSync(own, path)
  return net
}

const known = new Map<string, Ways>()

/** With the furniture as it is now, or else as it is when nobody has touched it. */
export const waysThrough = (room: RoomName, now?: readonly Ledge[]): Ways => {
  if (!now) {
    const found = known.get(room)
    if (found) return found
  }
  const { furniture }: RoomTemplate = rooms[room]
  const plan = readPicture(rooms[room])
  const grid = gridWith(plan, plan.doors)
  createTraps(trapsOf(rooms[room]), grid)
  const open = { ...plan, grid }
  const rest = ledgesAtRest(open, furniture)
  const ledges = now ? roughly(rest, now) : rest
  const isAtRest = keyOf(ledges) === keyOf(rest)
  const key = isAtRest ? room : `${room} ${keyOf(ledges)}`
  const ways =
    known.get(key) ??
    waysFrom(
      open,
      kept(key, () => findNet(open, ledges)),
    )
  known.set(key, ways)
  return ways
}
