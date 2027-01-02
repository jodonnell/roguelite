import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { foesOf } from "../look"
import { play, runIn } from "../play"

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#...............@..............#
################################
`

/** A hall with these beside the hero, all on one side of it, whom nothing hurts. */
const crowd = (...names: readonly FoeName[]) => {
  const run = runIn(HALL)
  const { hero } = run
  hero.safeSteps = 1e6
  run.pairRest = 1e6
  run.rooms[run.at].foes = names.map((name, i) =>
    createFoe(name, i, hero.x + (6 + i) * CELL, hero.y),
  )
  for (const foe of foesOf(run)) foe.health = 1e6
  return run
}

const isInHero = (foe: Foe, { hero }: Run) => overlaps(boxOf(foe), boxOf(hero))
const isIn = (one: Foe, other: Foe) => overlaps(boxOf(one), boxOf(other))

describe("a biter that is right at the hero", () => {
  it("first gets away from there, so that it is seen to open up", () => {
    const run = crowd("biter")
    const [biter] = foesOf(run)
    const { hero } = run
    Object.assign(biter, { x: hero.x, y: hero.y, moodSteps: 1000 })
    while (biter.mood === "idle") play(run, {}, 1)
    expect(isInHero(biter, run)).toBe(false)
  })
})

describe("large foes that are after one hero", () => {
  it.each<[FoeName, FoeName]>([
    ["overdue", "overdue"],
    ["lumbago", "overdue"],
    ["hushpuppet", "biter"],
    ["lumbago", "biter"],
    ["biter", "overdue"],
    ["hushpuppet", "hushpuppet"],
    ["lumbago", "hushpuppet"],
    ["eavesdropper", "eavesdropper"],
  ])("don't warn from one place: %s and %s", (first, second) => {
    const run = crowd(first, second)
    play(run, {}, 150)
    let inside = 0
    let warned = 0
    for (let i = 0; i < 1500; i += 1) {
      play(run, {}, 1)
      const [one, other] = foesOf(run)
      if (one.mood !== "windup" && other.mood !== "windup") continue
      warned += 1
      if (isIn(one, other)) inside += 1
    }
    expect(warned).toBeGreaterThan(0)
    expect(inside / warned).toBeLessThan(0.1)
  })
})
