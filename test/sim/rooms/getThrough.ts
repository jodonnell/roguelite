import { enterRoom, type Place } from "@/src/sim/doors"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import {
  readPicture,
  type RoomTemplate,
  trapsOf,
} from "@/src/sim/rooms/template"
import { stepRun } from "@/src/sim/run"
import { bellAt } from "@/src/sim/traps/choir"
import type { Run } from "@/src/sim/state"
import { type Ways, waysThrough } from "@/test/bot/ways"
import { newRun } from "../play"
import { clone } from "@/test/bot/clone"

/*
 * Finds a way through a trap room by trying things out in the real game: one jump,
 * run, swing or wait after the other, and never one in which the hero is hurt. The
 * foes of the room are left out, as this is about its traps.
 */

type Try = Readonly<{
  way: number
  after: number
  turnAt: number
  steps: number
  jump?: boolean
  down?: boolean
  attack?: boolean
}>
const WAYS = [1, -1] as const
const TRIES: readonly Try[] = [
  { way: 0, after: 0, turnAt: 0, steps: 12 },
  { way: 0, after: 0, turnAt: 3, steps: 80, jump: true, down: true },
  { way: 0, after: 0, turnAt: 0, steps: 80, jump: true },
  ...WAYS.flatMap((way): Try[] => [
    { way, after: way, turnAt: 0, steps: 10 },
    { way, after: way, turnAt: 0, steps: 30 },
    ...[4, 14, 26].flatMap((turnAt) =>
      [0, -way].map((after) => ({ way, after, turnAt, steps: 80, jump: true })),
    ),
    { way, after: way, turnAt: 0, steps: 80, jump: true },
  ]),
]
const SWINGS: readonly Try[] = WAYS.flatMap((way) => [
  { way, after: 0, turnAt: 2, steps: 34, attack: true },
  { way, after: 0, turnAt: 2, steps: 80, attack: true, jump: true },
])

/** What it is to do in the room, one thing after the other. */
type Errand = "take" | "solve" | "leave"

type Node = Readonly<{ run: Run; errand: number; rank: number }>
/** It gives up after so many tries. */
const MOST_NODES = 6000
/** The steps that are left count so much more than those before. Any way will do. */
const HASTE = 3
/** Whoever has not landed after so many steps came in some other way. */
const LANDING = 120
/** A try that ends in the air goes on until it lands: a deep fall takes longer than a jump. */
const MOST_FALL = 120

/** A copy that can be played on. What never changes is shared. */
const copy = (run: Run): Run => {
  const { rooms: all, hero, random, step, freeze, gold } = run
  const { foes, props, loot, traps, pieces, grid, leaves, ...rest } =
    all[run.at]
  const moved = clone({ hero, props, loot, traps, pieces, leaves })
  // Whoever gallops changes how fast it is.
  const stats = { ...run.stats }
  const room = { ...rest, foes, ...moved }
  return {
    ...run,
    stats,
    random,
    step,
    freeze,
    gold,
    hero: moved.hero,
    rooms: all.map((one, i) =>
      i === run.at ? { ...room, grid: grid.map((cells) => [...cells]) } : one,
    ),
    shots: [],
    events: [],
  }
}

/** A hero that has just come into this room, by a door or to a place in it. */
export const comeIn = (
  name: RoomName,
  hero: HeroName,
  by: number | Place,
): Run => {
  const template: RoomTemplate = rooms[name]
  const plan = readPicture(template)
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = newRun({ heir, stats: { ...heroes[hero].stats } })
  const at = run.castle.rooms.length - 1
  Object.assign(run.castle.rooms[at], {
    template: name,
    exits: plan.doors.map((_, door) => ({ door, to: at, by: door })),
  })
  const traps = trapsOf(template)
  run.rooms[at] = createRoom(plan, plan.doors, 0, template.furniture, traps)
  run.rooms[at].foes = []
  enterRoom(run, at, by)
  run.hero.safeSteps = 0
  return run
}

const prizesIn = (run: Run) =>
  run.rooms[run.at].props.filter(({ kind }) => kind !== "jar")

type Way = Readonly<{ steps: number; inputs: readonly Input[] }>

type Trip = Readonly<{ by: number | Place; out: number }>

/** Knowing these ways, it tries first what seems to lead to the door. */
const search = (
  ways: Ways,
  name: RoomName,
  hero: HeroName,
  { by, out }: Trip,
  errands: readonly Errand[],
): Way | null => {
  const toDoor = ways.stepsTo(ways.exits[out])
  const first = comeIn(name, hero, by)
  const near = (at: { x: number; y: number }, wide: number, high: number) =>
    new Map(
      ways.spots.flatMap(({ x, y }, spot) => {
        const [aside, above] = [Math.abs(x - at.x), y - at.y]
        return aside < wide && above > -40 && above < high
          ? [[spot, aside / 9 + Math.max(0, above) / 9] as const]
          : []
      }),
    )
  const toPrize = new Map(
    prizesIn(first).map((prop) => [prop.id, ways.stepsTo(near(prop, 90, 40))]),
  )
  const isDone = (run: Run, errand: Errand) =>
    errand === "take"
      ? prizesIn(run).length === 0
      : errand === "solve" &&
        run.rooms[run.at].traps.every(({ isSpent }) => isSpent)
  /** Where each bell of the song is, for the next of them. */
  const toBells = [0, 1, 2, 3].map((bell) => {
    const [trap] = first.rooms[first.at].traps
    if (trap?.kind !== "choir") return toDoor
    return ways.stepsTo(near(bellAt(trap, bell), 100, 360))
  })
  const farOf = (run: Run, errand: Errand) => {
    const { x, y } = run.hero
    if (errand === "leave") return ways.from(toDoor, x, y)
    if (errand === "take") {
      const [prize] = prizesIn(run)
      return prize
        ? ways.from(toPrize.get(prize.id)!, x, y) + prize.hits * 40 + 400
        : 0
    }
    const [{ order, count }] = run.rooms[run.at].traps
    return (
      ways.from(toBells[order[count] ?? 0], x, y) + (order.length - count) * 500
    )
  }

  // Who comes in from above lands before anything else.
  const landing: Input[] = []
  while (!first.hero.isGrounded && landing.length < LANDING) {
    landing.push(NO_INPUT)
    stepRun(first, NO_INPUT)
    if (first.events.some(({ type }) => type === "heroHurt")) return null
  }

  const inputs = new Map<Run, Readonly<{ from: Run | null; held: Input[] }>>()
  inputs.set(first, { from: null, held: landing })
  const open: Node[] = [{ run: first, errand: 0, rank: 0 }]
  const seen = new Set<string>()
  const wayTo = (last: Run, held: Input[]): Way => {
    const parts = [held]
    for (let at: Run | null = last; at;) {
      const link: Readonly<{ from: Run | null; held: Input[] }> =
        inputs.get(at)!
      parts.push(link.held)
      at = link.from
    }
    const all = parts.reverse().flat()
    return { steps: all.length, inputs: all }
  }

  for (let nodes = 0; open.length > 0 && nodes < MOST_NODES; nodes += 1) {
    let least = 0
    for (let i = 1; i < open.length; i += 1) {
      if (open[i].rank < open[least].rank) least = i
    }
    const [{ run: from, errand }] = open.splice(least, 1)
    const swings = errands[errand] === "leave" ? [] : SWINGS
    for (const what of [...swings, ...TRIES]) {
      const run = copy(from)
      const held: Input[] = []
      let isFine = true
      let isOut = false
      const isFalling = () => !run.hero.isGrounded
      for (
        let step = 0;
        step < what.steps || (isFalling() && step < what.steps + MOST_FALL);
        step += 1
      ) {
        const way = step < what.turnAt ? what.way : what.after
        const input: Input = {
          ...NO_INPUT,
          left: way < 0,
          right: way > 0,
          jump: !!what.jump && step < 30,
          down: !!what.down && step < what.turnAt,
          attack: !!what.attack && step > (what.jump ? 6 : 1) && step < 26,
        }
        held.push(input)
        const prizes = prizesIn(run).length
        stepRun(run, input)
        // Nor is a prize taken that a trap has done away with.
        const isLost =
          errands[errand] === "take" &&
          prizesIn(run).length < prizes &&
          run.events.some((one) => one.type === "trap" && one.act === "lost")
        if (isLost || run.events.some(({ type }) => type === "heroHurt")) {
          isFine = false
          break
        }
        if (run.events.some(({ type }) => type === "room")) {
          isOut = true
          break
        }
        if (what.jump && step > 5 && run.hero.isGrounded) break
      }
      if (!isFine) continue
      let next = errand
      while (next < errands.length - 1 && isDone(run, errands[next])) next += 1
      if (isOut) {
        if (run.enteredBy === out && errands[next] === "leave") {
          return wayTo(from, held)
        }
        continue
      }
      if (!run.hero.isGrounded) continue
      const { x, y } = run.hero
      const [prize] = prizesIn(run)
      const { traps } = run.rooms[run.at]
      const key = [
        Math.round(x / 40),
        Math.round(y),
        Math.round(run.step / 12),
        next,
        prize?.hits,
        traps
          .map(({ count, kind }) => (kind === "choir" ? count : ""))
          .join(""),
      ].join()
      if (seen.has(key)) continue
      seen.add(key)
      const rest = farOf(run, errands[next])
      const later = (errands.length - 1 - next) * 2000
      inputs.set(run, { from, held })
      open.push({ run, errand: next, rank: run.step + (rest + later) * HASTE })
    }
  }
  return null
}

/**
 * The first way that is found through a room without being hurt, or null. `out` is
 * the door that it is to leave by. To know the ways of each hero takes longer than to
 * search, and those of one do for nearly all, as they only tell where to look first.
 */
export const getThrough = (
  name: RoomName,
  hero: HeroName,
  trip: Trip,
  errands: readonly Errand[] = ["leave"],
): Way | null =>
  search(waysThrough(name, "bellguard"), name, hero, trip, errands) ??
  search(waysThrough(name, hero), name, hero, trip, errands)
