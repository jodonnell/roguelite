import { heapsOf } from "@/src/sim/heaps"
import { expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { waysHomeOf } from "@/src/sim/homeward"
import { spillHoard } from "@/src/sim/hunter/beaten"
import { doorsFrom, isOpenTo } from "@/src/sim/hunter/roads"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { parts } from "@/src/sim/parts"
import type { Run } from "@/src/sim/state"
import { newRun, play } from "../play"
import { chased, emptyCastle, huntOf } from "./hunts"

const SEEDS = [1, 2, 3, 4, 5, 6]

/** The hero stands at a way home, and the hunter is on its way there. */
const atBasket = (seed: number): Run => {
  const run = chased({ seed })
  const [{ room, piece }] = waysHomeOf(run)
  const [exit] = run.castle.rooms[room].exits.filter(({ to }) =>
    isOpenTo(run, to),
  )
  enterRoom(run, room, exit.door)
  const basket = run.rooms[room].pieces.find(({ id }) => id === piece)
  Object.assign(run.hero, { x: basket?.x, y: basket?.y })
  run.hero.safeSteps = 0
  // Right behind the door, or it would lose the trail.
  const its = run.castle.rooms[exit.to].exits.findIndex(({ to }) => to === room)
  const { box } = run.rooms[exit.to].doors[its]
  const hunter = huntOf(run)
  Object.assign(hunter, { room: exit.to, to: null, lost: 0 })
  hunter.foe.x = (box.left + box.right) / 2
  hunter.foe.y = (box.top + box.bottom) / 2 + 27
  return run
}

/** Gets in again and again, as whoever wants nothing but to go home. */
const clingTo = (run: Run, until: () => boolean, steps = 4000) => {
  for (let i = 0; i < steps && !until(); i += 1) {
    play(run, { up: i % 2 === 0 }, 1)
  }
}

it("can get to whoever waits at a way home", () => {
  for (const part of parts.keys()) {
    for (const seed of SEEDS) {
      const run = newRun({ part, seed, isHunted: true })
      const near = doorsFrom(run, huntOf(run).room)
      for (const { room } of waysHomeOf(run)) {
        expect(isOpenTo(run, room)).toBe(true)
        expect(near.has(room)).toBe(true)
      }
    }
  }
})

it.each(SEEDS)("breaks off a way home with its hit, in castle %i", (seed) => {
  const run = atBasket(seed)
  run.hero.health = run.stats.health = 1e6
  let wasIn = false
  const isHit = () => run.events.some(({ type }) => type === "heroHurt")
  for (let i = 0; i < 4000 && !isHit(); i += 1) {
    wasIn = run.homeward.ride !== null
    // It never gets as far as home, or it would be too late.
    const { ride } = run.homeward
    if (ride) run.homeward.ride = { ...ride, steps: 1 }
    play(run, { up: i % 2 === 0 }, 1)
  }
  expect(isHit()).toBe(true)
  expect(wasIn).toBe(true)
  expect(run.homeward.ride).toBeNull()
  expect(run.ending).toBeNull()
})

it("harms nobody who has left", () => {
  const run = atBasket(2)
  clingTo(run, () => huntOf(run).room === run.at)
  clingTo(run, () => run.homeward.ride !== null)
  run.hero.safeSteps = 1e9
  clingTo(run, () => run.ending !== null)
  expect(run.ending).toBe("home")
  run.hero.safeSteps = 0
  run.gold = 500
  const { health } = run.hero
  for (let i = 0; i < 300; i += 1) {
    const { hero } = run
    Object.assign(huntOf(run).foe, { x: hero.x, y: hero.y })
    play(run, {}, 1)
  }
  expect(run.hero.health).toBe(health)
  expect(run.ending).toBe("home")
  expect(run.gold).toBe(500)
})

it("has whoever it fells lose most of what they carried", () => {
  const run = atBasket(2)
  run.gold = 700
  run.hero.health = 1
  // Nobody rides away from it here, but stands and waits.
  for (let i = 0; i < 6000 && !run.ending; i += 1) play(run, {}, 1)
  expect(run.ending).toBe("fallen")
  const legacy = createLegacy(1)
  endRun(legacy, run)
  const last = legacy.family[0]
  expect(last.lost).toBe(700)
  expect(last.gold).toBeLessThan(700 / 2)
  expect(last.felledBy).not.toBeNull()
})

it("drops gold that is carried, and shared out at a fall, like any other", () => {
  const run = emptyCastle({ seed: 2 })
  const { hero } = run
  spillHoard(run, Object.assign(huntOf(run).foe, { x: hero.x, y: hero.y }))
  play(run, {}, 200)
  expect(run.gold).toBeGreaterThan(0)
  const legacy = createLegacy(1)
  run.ending = "fallen"
  // The first of a family is found to have had some in its boots.
  legacy.family.push({
    ...run.ringer,
    gold: 0,
    lost: 0,
    rooms: 1,
    hasWon: false,
    cameHome: false,
  })
  endRun(legacy, run)
  expect(legacy.gold).toBe(heapsOf(run).home)
})
