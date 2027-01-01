import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import {
  isHighUp,
  readPicture,
  type RoomTemplate,
} from "@/src/sim/rooms/template"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { hurtHero } from "@/src/sim/hurt"
import { stepRun } from "@/src/sim/run"
import { createFoe } from "@/src/sim/stepFoes"
import { NO_INPUT } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { type TrapName, traps } from "@/src/sim/traps"
import { clone } from "@/test/bot/clone"
import { runIn } from "../play"
import { PLANS } from "./plans"
import { hallWith, putHero, trapIn } from "./stage"

/*
 * Caught once is hurt once. Whoever was hit by something of the castle, and then goes
 * straight for the way out, isn't hit again before it is there.
 */

const names = Object.keys(heroes) as HeroName[]
const slowest = names.toSorted(
  (a, b) => heroes[a].stats.speed - heroes[b].stats.speed,
)[0]
/** One that a hit doesn't even stop is hit again soonest. */
const steadiest = names
  .filter((name) => name !== slowest)
  .toSorted((a, b) => heroes[b].stats.poise - heroes[a].stats.poise)[0]
const LONG = 1600
const PLACES = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95]

const isHit = ({ events }: Run) =>
  events.some(({ type }) => type === "heroHurt")

/** Stands about in a trap until it is hit. */
const getCaught = (kind: TrapName, hero: HeroName, part: number) => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const { run } = hallWith(PLANS[kind], { ringer, stats: heroes[hero].stats })
  const { left, right } = trapIn(run).box
  for (let i = 0; i < LONG; i += 1) {
    // It goes to and fro a little, as some traps wait for that.
    const sway = Math.sin(i / 20) * CELL
    putHero(run, left + part * (right - left) + sway)
    // It swings meanwhile, so that what stops others may not stop it.
    stepRun(run, { ...NO_INPUT, attack: i % 30 === 0 })
    if (isHit(run)) return run
  }
  return null
}

/** How often it is hit on its way out, to the side that is nearer. */
const hitsOnTheWay = (run: Run) => {
  const { left, right } = trapIn(run).box
  const wall = run.rooms[run.at].grid[0].length - 1
  const isAtWall = right >= wall * CELL
  const isLeft = isAtWall || run.hero.x - left < right - run.hero.x
  let hits = 0
  for (let i = 0; i < LONG; i += 1) {
    const { x, width } = run.hero
    if (x + width / 2 < left || x - width / 2 > right) return hits
    run.hero.health = run.stats.health
    stepRun(run, { ...NO_INPUT, left: isLeft, right: !isLeft })
    if (isHit(run)) hits += 1
  }
  return Infinity
}

describe.each(Object.keys(traps) as TrapName[])("the trap %s", (kind) => {
  it.each([slowest, steadiest])("lets a %s out that it has caught", (hero) => {
    const hits = PLACES.flatMap((part) => {
      const run = getCaught(kind, hero, part)
      return run ? [hitsOnTheWay(run)] : []
    })
    expect(Math.max(0, ...hits)).toBe(0)
  })
})

/** The middle of each row of spikes in a room, as far from its ends as one can be. */
const spikesOf = (name: RoomName) => {
  const template: RoomTemplate = rooms[name]
  // High up it is air that one falls through: see `falls.test.ts`.
  if (isHighUp(template)) return []
  const { grid } = readPicture(template)
  return grid.flatMap((cells, row) => {
    const middles: { x: number; y: number }[] = []
    for (let from = 0; from < cells.length; from += 1) {
      if (cells[from] !== "spikes") continue
      let to = from
      while (cells[to + 1] === "spikes") to += 1
      middles.push({ x: ((from + to + 1) / 2) * CELL, y: (row + 1) * CELL })
      from = to
    }
    return middles
  })
}

const HALL = ["####", "#@.#", "####"].join("\n")

it.each(
  (Object.keys(rooms) as RoomName[]).filter((name) => spikesOf(name).length),
)("whoever has fallen on the spikes of %s gets off them unhurt", (name) => {
  const ringer = { name: "Wren", hero: slowest, quirk: "storyteller" } as const
  const plain = runIn(HALL, { ringer, stats: heroes[slowest].stats })
  plain.rooms[plain.at].grid = readPicture(
    rooms[name] as RoomTemplate,
  ).grid.map((cells) => [...cells])
  const room = plain.rooms[plain.at]
  plain.rooms[plain.at] = { ...room, foes: [], doors: [] }
  for (const place of spikesOf(name)) {
    const ways = ([-1, 1] as const).map((way) => {
      const run = clone(plain)
      Object.assign(run.hero, { ...place, wasX: place.x, wasY: place.y })
      let hits = 0
      for (let i = 0; i < 200; i += 1) {
        run.hero.health = run.stats.health
        const jump = i % 40 > 4
        stepRun(run, { ...NO_INPUT, left: way < 0, right: way > 0, jump })
        if (isHit(run)) hits += 1
      }
      return hits
    })
    expect(Math.min(...ways), `${place.x / CELL}, ${place.y / CELL}`).toBe(1)
  }
})

it("lets go of whoever a piece of furniture has hit, but foes don't", () => {
  const run = runIn(HALL)
  const { hero, stats } = run
  const isHitBy = (by: Parameters<typeof hurtHero>[3]) => {
    hero.health = stats.health
    hero.safeSteps = 0
    return hurtHero(run, 5, hero.x, by)
  }
  expect(isHitBy({ piece: "saw" })).toBe(true)
  expect(isHitBy({ piece: "saw" })).toBe(false)
  expect(isHitBy({ trap: "toaster" })).toBe(false)
  expect(isHitBy("spikes")).toBe(false)
  const foe = createFoe("sloshpot", 50, hero.x, hero.y)
  expect(isHitBy({ foe })).toBe(true)
  for (let i = 0; i < 300; i += 1) stepRun(run, NO_INPUT)
  expect(isHitBy({ piece: "saw" })).toBe(true)
})
