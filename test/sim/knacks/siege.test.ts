import { describe, expect, it } from "vitest"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { doorPassed, enterRoom } from "@/src/sim/doors"
import { createCloud } from "@/src/sim/flour"
import {
  CELL,
  cellAt,
  type Grid,
  hasSpikes,
  isSlope,
  isStoneAt,
} from "@/src/sim/grid"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { draw, type Keeper } from "@/src/sim/random"
import { isSameScreen, screenAt } from "@/src/sim/rooms/template"
import { propByMark } from "@/src/sim/props"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { floorsIn, type Siege } from "@/src/sim/siege"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { isInWall } from "@/test/tester/watch"
import { newRun, play, playUntil } from "../play"
import { foesOf, knackIn } from "./arena"
import { plantAt } from "./deeds"

/* A room shuts its gates behind the hero. No knack is a way out. */

const names = Object.keys(heroes) as HeroName[]
/** Castles that have such a room. */
const SEEDS = Array.from({ length: 30 }, (_, seed) => seed)
  .filter((seed) =>
    newRun({ seed }).rooms.some(({ siege }) => siege?.gates.length),
  )
  .slice(0, 10)

const siegeIn = (run: Run): Siege => {
  const { siege } = run.rooms[run.at]
  if (!siege) throw new Error("There are no gates here")
  return siege
}

/** The hero stands where the first foe on a floor did, and all gates are shut. */
const besieged = (hero: HeroName, seed: number, part = 0): Run => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = newRun({ ringer, stats: heroes[hero].stats, seed, part })
  const at = run.rooms.findIndex(({ siege }) => siege?.gates.length)
  enterRoom(run, at, run.castle.rooms[at].exits[0].door)
  const home = siegeIn(run).homes.find(
    ({ kind }) => !kindOf(kind).flies && kind !== "moonbob",
  )
  Object.assign(run.hero, { x: home?.x, y: home?.y, vx: 0, vy: 0 })
  run.hero.safeSteps = 1e6
  playUntil(run, () => siegeIn(run).state === "shut")
  return run
}

/** Nothing takes root under a hatch in the floor, nor stands behind a gate. */
const isInRoom = (run: Run, { x, y }: Readonly<{ x: number; y: number }>) =>
  run.rooms[run.at].screens.some((one) => isSameScreen(one, screenAt(x, y)))

/** What is wrong, if somebody is in stone or outside of the room. */
const troubleIn = (run: Run, at: number): string | null => {
  const { grid } = run.rooms[at]
  if (run.at !== at) return `the hero is in room ${run.at}`
  const outside = [run.hero, ...run.rooms[at].foes].map(boxOf).find(
    ({ left, right, top, bottom }) =>
      // Written so that what isn't a number is outside too.
      !(
        left >= 0 &&
        top >= 0 &&
        right <= grid[0].length * CELL &&
        bottom <= grid.length * CELL
      ),
  )
  if (outside) return `somebody is outside, at ${JSON.stringify(outside)}`
  if (isInWall(run.hero, grid)) return "the hero is in a wall"
  // Right at one, it may be off by what a number leaves out.
  const { left, right, top, bottom } = boxOf(run.hero)
  const box = { left: left + 0.01, right: right - 0.01, top, bottom }
  const isInGate = siegeIn(run).gates.some((gate) => overlaps(gate, box))
  return isInGate ? "the hero is in a gate" : null
}

/** It is asked for after each step: `expect` itself would take half of the time. */
const checkAll = (run: Run, at: number) => {
  const trouble = troubleIn(run, at)
  if (trouble) throw new Error(trouble)
}

/** Where the slope ends below that somebody stands on, if it is one. */
const footOf = (grid: Grid, { x, y }: { x: number; y: number }) => {
  const isOnSlope = (at: number, on: number) =>
    isSlope(cellAt(grid, Math.floor(at / CELL), Math.floor((on - 1) / CELL))) ||
    isSlope(cellAt(grid, Math.floor(at / CELL), Math.floor((on + 1) / CELL)))
  let foot = { x, y }
  for (const way of [-1, 1]) {
    let at = { x, y }
    while (isOnSlope(at.x, at.y)) {
      const next = walkTo(grid, at, at.x + way * CELL)
      if (next === null || next < at.y) break
      at = { x: at.x + way * CELL, y: next }
    }
    if (at.y > foot.y) foot = at
  }
  return foot
}

/** Goes for a gate, and for another after a while, with all that it can do. */
const mashAtGates = (run: Run, steps: number, seed: number) => {
  const keeper: Keeper = { random: seed }
  const { gates } = siegeIn(run)
  const { at } = run
  let keys: Partial<Input> = {}
  for (let i = 0; i < steps && siegeIn(run).state === "shut"; i += 1) {
    if (i % 9 === 0) {
      const has = (odds: number) => draw(keeper, odds) === 0
      const gate = gates[Math.floor(i / 200) % gates.length]
      const isLeft = gate.left < run.hero.x
      keys = {
        left: isLeft && !has(5),
        right: !isLeft && !has(5),
        up: gate.top < run.hero.y && has(2),
        down: gate.top > run.hero.y && has(2),
        jump: has(2),
        attack: has(2),
        spell: !has(3),
        dash: has(5),
      }
    }
    run.hero.safeSteps = 100
    play(run, keys, 1)
    checkAll(run, at)
  }
}

describe.each(names)("shut in with a %s", (hero) => {
  it.each(SEEDS)("no gate lets anybody out, in castle %i", (seed) => {
    const run = besieged(hero, seed)
    mashAtGates(run, 700, seed + 1)
    playUntil(run, ({ freeze }) => freeze === 0)
  })

  it.each(SEEDS)("all foes are where one gets to, in castle %i", (seed) => {
    const run = besieged(hero, seed)
    for (const foe of foesOf(run)) foe.health = 10_000
    mashAtGates(run, 500, seed + 7)
    play(run, {}, 90)
    const { grid } = run.rooms[run.at]
    // Nobody arrives at a door, but a foe may well stand there.
    // Whatever is there to be broken can be reached, if only by the furniture.
    const { marks } = readPicture(rooms[run.castle.rooms[run.at].template])
    const floors = [
      ...floorsIn(grid, [], siegeIn(run).homes),
      ...marks.filter(({ mark }) => propByMark(mark)),
    ]
    for (const foe of foesOf(run)) {
      const { isGrounded, tilt, kind } = foe
      if (!isGrounded || tilt !== 0 || kindOf(kind).flies) continue
      // One gets anywhere over spikes by bouncing.
      const { left, right } = boxOf(foe)
      if (hasSpikes(grid, left, right, foe.y - 1)) continue
      const { x, y } = footOf(grid, foe)
      const isNear = floors.some(
        (floor) =>
          Math.abs(floor.x - x) <= 8 * CELL && floor.y - y <= 3 * CELL + 1,
      )
      expect(isNear).toBe(true)
    }
  })
})

describe("the witch in a locked room", () => {
  it.each(SEEDS)("comes out inside, wherever a flower is: %i", (seed) => {
    const run = besieged("foxglove", seed)
    const { at, hero } = run
    const { x, y } = hero
    for (const gate of siegeIn(run).gates) {
      const middle = (gate.left + gate.right) / 2
      for (const root of [
        { x: middle, y: gate.bottom },
        { x: middle, y: gate.top },
        { x: gate.left - CELL / 2, y: gate.bottom },
        { x: gate.right + CELL / 2, y: gate.bottom },
      ]) {
        if (!isInRoom(run, root)) continue
        const garden = knackIn(run, "foxglove")
        Object.assign(hero, { x, y, vx: 0, vy: 0 })
        Object.assign(garden, { flowers: [], seeds: [], swapRest: 0, rest: 0 })
        plantAt(run, root)
        play(run, { spell: true }, 16)
        checkAll(run, at)
        play(run, {}, 3)
      }
    }
  })

  it("has no way out through a flower behind a gate of a bent room", () => {
    // Its doors lie inside of the picture, where a screen is missing beside them.
    const innerGateOf = (run: Run) => {
      const { grid, siege } = run.rooms[run.at]
      return siege?.gates.find(
        ({ left, right, top, bottom }) =>
          bottom - top > CELL && left > 0 && right < grid[0].length * CELL,
      )
    }
    // They are rare. This is a little before the first castle with one.
    const run = Array.from({ length: 200 }, (_, i) => 340 + i)
      .values()
      .filter((seed) =>
        newRun({ seed, part: 1 }).rooms.some(
          ({ siege }) => siege?.gates.length,
        ),
      )
      .map((seed) => besieged("foxglove", seed, 1))
      .find((one) => innerGateOf(one))
    if (!run) throw new Error("No room has a gate inside of its picture")
    const { at } = run
    const { left, right, bottom } = innerGateOf(run)!
    for (const x of [left - CELL / 2, right + CELL / 2]) {
      Object.assign(knackIn(run, "foxglove"), {
        flowers: [],
        swapRest: 0,
        rest: 0,
      })
      plantAt(run, { x, y: bottom })
      play(run, { spell: true }, 16)
      checkAll(run, at)
      play(run, {}, 3)
    }
  })

  it("loses a flower that a gate comes down on", () => {
    const run = besieged("foxglove", SEEDS[0])
    const [gate] = siegeIn(run).gates
    plantAt(run, { x: (gate.left + gate.right) / 2, y: gate.bottom })
    play(run, {}, 2)
    expect(knackIn(run, "foxglove").flowers).toEqual([])
  })
})

describe("the grandmother in a locked room", () => {
  it("gets her yarn back from a gate that has opened", () => {
    // A gate in a wall: the sides of one in the floor are of stone.
    const isInSide = ({ top, bottom }: Box) => bottom - top > CELL
    const run = SEEDS.map((seed) => besieged("grandmother", seed)).find((one) =>
      siegeIn(one).gates.some(isInSide),
    )
    if (!run) throw new Error("No room has a gate in its side")
    const siege = siegeIn(run)
    const gate = siege.gates.find(isInSide)!
    const yarn = knackIn(run, "grandmother")
    // It sticks in the side that looks into the room.
    const isLeft = gate.left === 0
    const x = isLeft ? gate.right + 4 : gate.left - 4
    const y = (gate.top + gate.bottom) / 2
    Object.assign(run.hero, { x: isLeft ? x + 150 : x - 150, y: gate.bottom })
    const at = { x, y, wasX: x, wasY: y }
    yarn.knots.push({ foe: null, ...at, length: 900 })
    yarn.balls -= 1
    play(run, {}, 2)
    expect(yarn.knots).toHaveLength(1)
    siege.waves = []
    run.rooms[run.at].foes = []
    playUntil(run, () => siege.state === "won")
    play(run, {}, 2)
    expect(knackIn(run, "grandmother").knots).toEqual([])
  })
})

describe("the miller in a locked room", () => {
  it.each(SEEDS)("isn't thrown through a gate by a boom: %i", (seed) => {
    const run = besieged("miller", seed)
    const { at, hero } = run
    const { grid } = run.rooms[at]
    for (const { left, right, top, bottom } of siegeIn(run).gates) {
      for (const way of [-1, 1]) {
        // Right at the gate, with the flour on the side of the room.
        const x = way < 0 ? left - 40 : right + 40
        const isInFloor = bottom === grid.length * CELL
        const under = isInFloor ? top : top + 2 * CELL + 60
        const y = bottom - top > CELL ? bottom : under
        if (x < CELL || isStoneAt(grid, x, y - 40)) continue
        Object.assign(hero, { x, y, vx: 0, vy: 0 })
        // Beside a bent room, that may be outside of it.
        if (doorPassed(run.rooms[at].doors, hero) >= 0) continue
        if (isInWall(hero, grid) || !isInRoom(run, hero)) continue
        for (const down of [0, 60]) {
          const from = { x: x + way * 60, y: y - 40 + down, vx: 0, vy: 0 }
          const cloud = createCloud(1, from)
          Object.assign(cloud, { reach: cloud.fullReach, fuse: 1 })
          knackIn(run, "miller").clouds.push(cloud, { ...cloud, id: 2 })
          for (let i = 0; i < 25; i += 1) {
            play(run, {}, 1)
            checkAll(run, at)
          }
        }
      }
    }
  })
})
