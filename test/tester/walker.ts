import { doorPassed } from "@/src/sim/doors"
import { type Hero, stepHero } from "@/src/sim/hero"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { draw, type Keeper } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { askedOf, holdOnLedges, strikeFurniture } from "@/src/sim/stepFurniture"
import { pressAt } from "../bot/lordDoor"
import { type Ways, waysThrough } from "../bot/ways"

/*
 * Somebody who only walks. Nothing hurts it, and all foes fall as soon as it sees
 * them, so that gates open again. It finds its way with basic jumps.
 */

type Try = Readonly<{
  way: number
  after: number
  turnAt: number
  jump: boolean
  down: boolean
}>

const TRIES: readonly Try[] = ([1, -1, 0] as const).flatMap((way) =>
  ([way, 0, -way] as const).flatMap((after) =>
    [4, 14, 26].flatMap((turnAt) => [
      { way, after, turnAt, jump: true, down: false },
      { way, after, turnAt, jump: false, down: false },
      { way, after, turnAt, jump: true, down: true },
    ]),
  ),
)
/**
 * How much its own steps count against those that are left. Those are of whoever moves
 * worst, and a hero that floats takes longer for the same jump: if they counted as much,
 * it would rather stay where it is.
 */
const HASTE = 0.5
const NO_RIDE = { x: 0, y: 0 }
const LONGEST_TRY = 300
/** One try in so many is any, so that it never does the same for ever. */
const STRAYS = 9
/** Far more than the way through the largest room takes. */
const PATIENCE = 3 * 60 * 60
/** Far more ways than there are in a castle, also with some gone twice. */
const MOST_TRIES = 300
/** What nobody would choose, if there is anything else. */
const NOWHERE = 1e7

const inputOf = ({ way, after, turnAt, jump, down }: Try, step: number) => {
  const now = step < turnAt ? way : after
  return {
    ...NO_INPUT,
    left: now < 0,
    right: now > 0,
    jump: jump && step > 0,
    down: down && step < turnAt,
  } satisfies Input
}

const isDone = ({ turnAt }: Try, step: number, { isGrounded }: Hero) =>
  step >= LONGEST_TRY || (step > turnAt && isGrounded)

/** How far it is to a door from where a try would end. */
const farAfter = (
  run: Run,
  ways: Ways,
  steps: Float64Array,
  door: number,
  one: Try,
): number => {
  const { hero: real, events } = run
  const room = run.rooms[run.at]
  const { grid, pieces } = room
  const hero: Hero = { ...real, struck: [], thrown: null }
  // It may stand on furniture, which holds the hero of the run.
  run.hero = hero
  run.events = []
  room.pieces = pieces.map((piece) => ({ ...piece }))
  const end = () => {
    for (let step = 0; ; step += 1) {
      const wasGrounded = hero.isGrounded
      stepHero(hero, run.stats, inputOf(one, step), grid, [])
      holdOnLedges(run, wasGrounded, NO_RIDE)
      const passed = doorPassed(ways.plan.doors, hero)
      if (passed >= 0) return passed === door ? step : NOWHERE
      if (isDone(one, step, hero)) {
        return step * HASTE + ways.from(steps, hero.x, hero.y)
      }
    }
  }
  const far = end()
  run.hero = real
  room.pieces = pieces
  run.events = events
  return far
}

const stepSafely = (run: Run, input: Input) => {
  run.hero.safeSteps = 60
  run.hero.health = run.stats.health
  const room = run.rooms[run.at]
  if (run.at !== run.castle.boss) room.foes = []
  // What it finds on its way is left where it is.
  run.shots = []
  stepRun(run, input)
}

/**
 * Walks to a door until it is out of the room. Tells by which door it left, as it may
 * run too far on its way, or null if it never did.
 */
const leaveBy = (keeper: Keeper, run: Run, door: number): number | null => {
  const { at } = run
  const { template, exits } = run.castle.rooms[at]
  const ways = waysThrough(template, run.ringer.hero)
  const steps = ways.stepsTo(ways.exits[door])
  let left = PATIENCE
  let isStuck = false
  while (left > 0) {
    if (!isStuck && left < PATIENCE / 2) {
      isStuck = true
      strikeAll(run)
    }
    const all = TRIES.map((one) => ({
      one,
      far: farAfter(run, ways, steps, door, one),
    }))
    const inside = all.filter(({ far }) => far < NOWHERE)
    const isStray = draw(keeper, STRAYS) === 0 && inside.length > 0
    const { one } = isStray
      ? inside[draw(keeper, inside.length)]
      : all.reduce((best, other) => (other.far < best.far ? other : best))
    for (let step = 0; ; step += 1) {
      const press = pressAt(run, door)
      stepSafely(run, press ?? inputOf(one, step))
      left -= 1
      if (run.at !== at) {
        const by = exits.find(
          (exit) => exit.to === run.at && exit.by === run.enteredBy,
        )
        return by?.door ?? null
      }
      if (!press && isDone(one, step, run.hero)) break
    }
  }
  return null
}

/** Turns all that asks for a blow, as some of it only helps on one side at a time. */
const strikeAll = (run: Run) => {
  for (const piece of run.rooms[run.at].pieces) {
    for (const box of askedOf(piece, run).slice(0, 1)) {
      strikeFurniture(run, box, [])
    }
  }
}

type Way = Readonly<{ room: number; door: number }>

/** The first door on the way to one that is wanted. */
const wayOn = (run: Run, isWanted: (way: Way) => boolean): number | null => {
  const from = new Map<number, number | null>([[run.at, null]])
  for (const [room, first] of from) {
    for (const { door, to } of run.castle.rooms[room].exits) {
      if (isWanted({ room, door })) return first ?? door
      // Nobody comes back from there.
      if (to !== run.castle.boss && !from.has(to)) from.set(to, first ?? door)
    }
  }
  return null
}

/**
 * Goes by every exit of a castle, in both directions, and to the boss last. Tells
 * how many ways it went, and which exits it didn't get through.
 */
export const walkEverywhere = (run: Run) => {
  const keeper = { random: run.random }
  const { rooms, boss } = run.castle
  const walked = new Set<string>()
  const lost: string[] = []
  let tries = 0
  const go = (door: number): boolean => {
    const { at } = run
    const { template } = rooms[at]
    const by = leaveBy(keeper, run, door)
    tries += 1
    if (by !== null) walked.add(`${at},${by}`)
    if (by === door || (by !== null && tries < MOST_TRIES)) return true
    const { side, screen } = waysThrough(template, run.ringer.hero).plan.doors[
      door
    ]
    lost.push(`${template}, ${side} of ${screen.column}, ${screen.row}`)
    return false
  }
  const isToBoss = ({ room, door }: Way) =>
    rooms[room].exits.some((exit) => exit.door === door && exit.to === boss)
  const isNew = (way: Way) =>
    !walked.has(`${way.room},${way.door}`) && !isToBoss(way)
  for (let door = wayOn(run, isNew); door !== null; door = wayOn(run, isNew)) {
    if (!go(door)) return { ways: walked.size, lost }
  }
  while (run.at !== boss) {
    const door = wayOn(run, isToBoss)
    if (door === null || !go(door)) break
  }
  return { ways: walked.size, lost }
}
