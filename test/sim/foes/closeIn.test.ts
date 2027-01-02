import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { foesOf } from "../look"
import { play, runIn } from "../play"

/*
 * Whoever sees the hero comes closer, so that one fights several at once and doesn't find
 * them at home one by one.
 */

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..@...........................#
################################
`
/** Beyond where it stands still, and in sight. */
const FAR = 11.5 * CELL

const facing = (name: FoeName, part = 0) => {
  const run = runIn(ROOM)
  run.part = part
  run.hero.safeSteps = 1e5
  const foe = createFoe(name, 0, run.hero.x + FAR, run.hero.y)
  foe.facing = 1
  run.rooms[run.at].foes = [foe]
  return { run, foe }
}
const awayOf = ({ run, foe }: ReturnType<typeof facing>) =>
  Math.abs(foe.x - run.hero.x)

/** It is kept from attacking, as if others had their turns. */
const wait = ({ run, foe }: ReturnType<typeof facing>, steps: number) => {
  for (let i = 0; i < steps; i += 1) {
    foe.moodSteps = 2
    play(run, {}, 1)
    if (foe.mood !== "idle") foe.mood = "idle"
  }
}

describe.each<FoeName>(["puddlewick", "candleback", "sloshpot", "overdue"])(
  "the %s",
  (name) => {
    it("comes closer once it sees the hero", () => {
      const one = facing(name)
      wait(one, 240)
      expect(awayOf(one)).toBeLessThan(FAR - 2 * CELL)
    })
  },
)

it("comes faster in each part further in", () => {
  const [near, far] = [facing("puddlewick"), facing("puddlewick", 4)]
  wait(near, 60)
  wait(far, 60)
  expect(awayOf(far)).toBeLessThan(awayOf(near))
})

it("leaves those alone who have a place of their own, or are asleep", () => {
  const mat = facing("crumbailiff")
  const sleeper = facing("puddlewick")
  sleeper.foe.isAsleep = true
  for (const one of [mat, sleeper]) {
    wait(one, 200)
    expect(Math.abs(one.foe.x - one.foe.homeX)).toBeLessThan(3 * CELL)
  }
})

it("doesn't walk off its ledge to get there", () => {
  const run = runIn(`
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.................###########..#
#..............................#
#..@...........................#
################################
`)
  run.hero.safeSteps = 1e5
  const top = 6 * CELL
  const foe = createFoe("puddlewick", 0, 23 * CELL, top)
  run.rooms[run.at].foes = [foe]
  run.hero.x = 14 * CELL
  play(run, {}, 400)
  expect(foe.y).toBe(top)
})

it("doesn't have two who walk come to the same place", () => {
  const run = runIn(ROOM)
  run.hero.safeSteps = 1e5
  run.rooms[run.at].foes = [0, 1].map((id) =>
    createFoe("puddlewick", id, run.hero.x + FAR - id * 4 * CELL, run.hero.y),
  )
  for (let i = 0; i < 400; i += 1) {
    for (const foe of foesOf(run)) foe.moodSteps = 2
    play(run, {}, 1)
  }
  const [one, other] = foesOf(run)
  expect(Math.abs(one.x - other.x)).toBeGreaterThan(one.width / 2)
})
