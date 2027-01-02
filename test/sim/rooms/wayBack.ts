import { doorPassed, enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { hasteOf } from "@/src/sim/haste"
import { type Hero, stepHero } from "@/src/sim/hero"
import type { HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture, type RoomTemplate } from "@/src/sim/rooms/template"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { clone } from "@/test/bot/clone"
import { holdOn, ledgesNow } from "@/test/bot/ledges"
import { newRun } from "../play"

/*
 * Somebody on the way back through a room that is won. It finds its way from door to door
 * by how the hero moves in a fight, and then presses the same keys at the same places. So
 * whatever gets it there sooner must still land wherever it would have landed.
 */

/** One run or jump: its keys in each step, and where it ends. */
type Leg = Readonly<{
  keys: readonly Input[]
  x: number
  y: number
  isJump: boolean
}>
type Node = {
  hero: Hero
  from: Hero | null
  steps: number
  legs: Link | null
  door: number
}
type Link = { leg: Leg; before: Link | null }

const keysOf = (way: number, more: Partial<Input> = {}): Input => ({
  ...NO_INPUT,
  left: way < 0,
  right: way > 0,
  ...more,
})
/** It runs on for so many steps before it thinks again. */
const RUNS = 8
const TURNS = [6, 14, 24]
const LONGEST = 240
const WAYS = [1, -1]

/** What may be done from a place: keys for the first steps, and keys from then on. */
const TRIES = [
  ...WAYS.map((way) => ({ first: keysOf(way), turnAt: 1, next: keysOf(way) })),
  ...WAYS.flatMap((way) => {
    const jump = keysOf(way, { jump: true })
    return [
      { first: jump, turnAt: 1, next: jump },
      { first: jump, turnAt: 8, next: keysOf(way) },
      ...TURNS.flatMap((turnAt) =>
        [0, -way].map((to) => ({
          first: jump,
          turnAt,
          next: keysOf(to, { jump: true }),
        })),
      ),
      ...TURNS.map((turnAt) => ({
        first: keysOf(0, { jump: true }),
        turnAt,
        next: jump,
      })),
    ]
  }),
  {
    first: keysOf(0, { jump: true }),
    turnAt: 1,
    next: keysOf(0, { jump: true }),
  },
  ...[0, ...WAYS].map((way) => ({
    first: keysOf(way, { jump: true, down: true }),
    turnAt: 3,
    next: keysOf(way),
  })),
]

/** A room with all its doors open and nothing in it that is to be fought. */
const wonRoom = (name: RoomName, hero: HeroName): Run => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = newRun({ heir, stats: statsOf(heir, {}) })
  const template: RoomTemplate = rooms[name]
  const plan = readPicture(template)
  const { at } = run
  const room = createRoom(plan, plan.doors, 1, template.furniture)
  run.rooms[at] = { ...room, foes: [], color: 1 }
  const others = [...run.castle.rooms.keys()].filter((other) => other !== at)
  const exits = plan.doors.map((_, door) => ({
    door,
    to: others[door % others.length],
    by: 0,
  }))
  Object.assign(run.castle.rooms[at], { template: name, exits })
  return run
}

const keyOf = ({ x, y, vx }: Hero) =>
  `${Math.round(x / 60)},${Math.round(y / 20)},${Math.round(vx / 10)}`

/** It runs where it can, and jumps only if that saves it so many steps. */
const JUMPS_FOR = 8
/** Nobody jumps to the very inch, so a way counts only if it works from here too. */
const INCH = 12

/** The quickest ways from where the hero is to each door, or to this one, as in a fight. */
export const waysBack = (run: Run, only?: number): Map<number, Leg[]> => {
  const { grid, doors } = run.rooms[run.at]
  const ledges = ledgesNow(run)
  /** Presses keys until it has come down, or is through a door. */
  const go = (from: Hero, keyAt: (step: number) => Input | undefined) => {
    // The key of the last jump was let go in between.
    const held = { ...from.held, jump: false }
    const hero = { ...from, held, jumpWait: 0 }
    const keys: Input[] = []
    let hasFlown = false
    while (keys.length < LONGEST) {
      const input = keyAt(keys.length)
      if (!input) break
      const wasGrounded = hero.isGrounded
      keys.push(input)
      stepHero(hero, run.stats, input, grid, [])
      holdOn(ledges, hero, run.stats, wasGrounded)
      const door = doorPassed(doors, hero)
      if (door >= 0) return { hero, keys, door }
      hasFlown ||= !hero.isGrounded
      if (hero.isGrounded && (hasFlown || keys.length >= RUNS)) break
    }
    return { hero, keys, door: -1 }
  }
  const isSure = ({ hero, from, door, legs }: Node) =>
    !from ||
    !legs ||
    [-INCH, INCH].every((aside) => {
      const { keys } = legs.leg
      const moved = { ...from, x: from.x + aside }
      const end = go(moved, (step) => keys[step] ?? keys.at(-1))
      // On a slope an inch aside is also up to an inch higher.
      const isLevel = Math.abs(end.hero.y - hero.y) <= INCH
      return end.door === door && (door >= 0 || isLevel)
    })
  const found = new Map<number, Leg[]>()
  const seen = new Set<string>()
  const waiting: Node[][] = []
  const put = (node: Node) => (waiting[node.steps] ??= []).push(node)
  const start = { ...run.hero, haste: 0 }
  put({ hero: start, from: null, steps: 0, legs: null, door: -1 })
  for (let at = 0; at < waiting.length; at += 1) {
    for (const node of waiting[at] ?? []) {
      const key = node.door < 0 ? keyOf(node.hero) : ""
      if (seen.has(key) || found.has(node.door) || !isSure(node)) continue
      if (node.door >= 0) {
        const legs: Leg[] = []
        for (let link = node.legs; link; link = link.before)
          legs.unshift(link.leg)
        found.set(node.door, legs)
        if (found.size === doors.length || node.door === only) return found
        continue
      }
      seen.add(key)
      const from = node.hero
      for (const { first, turnAt, next } of TRIES) {
        const end = go(from, (step) => (step < turnAt ? first : next))
        const { hero, keys, door } = end
        if (door < 0 && !hero.isGrounded) continue
        const leg = { keys, x: hero.x, y: hero.y, isJump: first.jump }
        const legs = { leg, before: node.legs }
        const steps = at + keys.length + (first.jump ? JUMPS_FOR : 0)
        put({ hero, from, steps, legs, door })
      }
    }
  }
  return found
}

/** So far off it still is where it meant to be. */
const NEAR = 1.5 * CELL
/** So often it thinks again before it gives up. */
const MOST_MISSES = 5

export type Trip = Readonly<{
  /** Whether it has got to its door, and how many steps that took. */
  isThere: boolean
  steps: number
  /** How often it came down somewhere else than it would have in a fight. */
  missed: number
}>

/** Goes to a door. Its fingers may be too soon or too late by some steps. */
export const goBack = (
  from: Run,
  door: number,
  legs: readonly Leg[],
  lateBy: () => number = () => 0,
  watch: (run: Run) => void = () => {},
): Trip => {
  const run = clone(from)
  const { at } = run
  const { to } = run.castle.rooms[at].exits[door]
  const { hero } = run
  let way = [...legs]
  let missed = 0
  let steps = 0
  while (way.length > 0 && missed < MOST_MISSES) {
    const [leg] = way
    way = way.slice(1)
    hero.held = { ...hero.held, jump: false }
    hero.jumpWait = 0
    const late = lateBy()
    let gone = 0
    let hasFlown = false
    while (gone < LONGEST * 2) {
      // It may let go too soon or too late, but always presses.
      const key = gone && Math.floor(gone + (0.5 - late) * hasteOf(hero))
      const keys = leg.keys.at(Math.max(0, Math.min(key, leg.keys.length - 1)))
      stepRun(run, keys ?? NO_INPUT)
      watch(run)
      steps += 1
      gone += hasteOf(hero)
      if (run.at !== at) return { isThere: run.at === to, steps, missed }
      hasFlown ||= !hero.isGrounded
      if (!hero.isGrounded) continue
      const isPast = (hero.x - leg.x) * hero.vx >= 0
      if (hasFlown || (!leg.isJump && isPast)) break
    }
    const isOff = Math.hypot(hero.x - leg.x, hero.y - leg.y) > NEAR
    if (!isOff) {
      // Whoever looks where it goes sets out from where it means to, and no error adds up.
      if (hero.y === leg.y) hero.x = leg.x
      continue
    }
    missed += 1
    way = waysBack(run, door).get(door) ?? []
  }
  return { isThere: false, steps, missed }
}

/** Comes in by one door of a room. */
export const comeIn = (name: RoomName, hero: HeroName, door: number): Run => {
  const run = wonRoom(name, hero)
  enterRoom(run, run.at, door)
  return run
}
