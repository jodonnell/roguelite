import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import { setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { foesOf } from "./look"
import { play, runIn } from "./play"

const wide = (row: string) => row + row
const HALL = [
  wide("################################"),
  ...Array.from({ length: 11 }, () => `#${".".repeat(62)}#`),
  `#......@${".".repeat(55)}#`,
  wide("################################"),
].join("\n")

/** These stand so many cells from the hero, whom nothing hurts. */
const fight = (...names: readonly (readonly [FoeName, number])[]) => {
  const run = runIn(HALL)
  run.hero.safeSteps = 1e6
  run.rooms[run.at].foes = names.map(([name, away], i) =>
    createFoe(name, i, run.hero.x + away * CELL, run.hero.y),
  )
  return run
}

/** In how many of these steps somebody winds up while it stands in somebody else. */
const countHidden = (run: ReturnType<typeof fight>, steps: number) => {
  let count = 0
  for (let step = 0; step < steps; step += 1) {
    play(run, {}, 1)
    const all = foesOf(run)
    const isHidden = all.some(
      (foe) =>
        foe.mood === "windup" &&
        all.some((one) => one !== foe && overlaps(boxOf(foe), boxOf(one))),
    )
    if (isHidden) count += 1
  }
  return count
}

describe("those who make room for each other", () => {
  it("don't stay in one place", () => {
    const run = fight(["omnibus", 12], ["rubric", 12.5], ["alphabite", 12.2])
    // As they get out of each other, nobody sees the hero.
    play(run, {}, 120)
    const [a, b, c] = foesOf(run).map(boxOf)
    expect(overlaps(a, b) || overlaps(a, c) || overlaps(b, c)).toBe(false)
  })

  it("get out from between two others", () => {
    const run = fight(["alphabite", 7], ["alphabite", 7.6], ["alphabite", 8.2])
    const [left, foe, right] = foesOf(run)
    // Their teeth are stuck in the floor.
    for (const one of [left, right]) setMood(one, "rest")
    play(run, {}, 40)
    expect([left.mood, right.mood]).toEqual(["rest", "rest"])
    for (const one of [left, right])
      expect(overlaps(boxOf(foe), boxOf(one))).toBe(false)
  })

  it("don't wind up in somebody else", () => {
    const run = fight(["circumspect", 8], ["rubric", 11], ["slipsmith", 13])
    expect(countHidden(run, 1200)).toBeLessThan(60)
  })

  it("still come to the hero, and attack", () => {
    const run = fight(["rubric", 10], ["alphabite", 12])
    const struck = new Set<FoeName>()
    for (let step = 0; step < 1500; step += 1) {
      play(run, {}, 1)
      for (const { mood, kind } of foesOf(run))
        if (mood === "strike") struck.add(kind)
    }
    expect([...struck].sort()).toEqual(["alphabite", "rubric"])
  })

  it("don't walk off what they stand on", () => {
    const run = runIn(`
################################
#..............................#
#..............................#
#................m.............#
#.............-------..........#
#..............................#
#..............................#
#....@.........................#
################################
`)
    run.hero.safeSteps = 1e6
    const [foe] = foesOf(run)
    const other = createFoe("alphabite", 99, foe.x + 20, foe.y)
    run.rooms[run.at].foes.push(other)
    play(run, {}, 100)
    expect(other.y).toBe(4 * CELL)
  })
})
