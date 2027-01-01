import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import { waitsOf } from "@/src/sim/heroes/styles/miller"
import { play } from "@/test/sim/play"
import { foesOf, wearing } from "@/test/sim/tricks/wearing"

describe("the leaky sack", () => {
  const FLOOR = "#......@.......c#"

  /** Smashes once, held back for so long, and tells what came of it. */
  const smash = (level: number, isFull = true, floor = FLOOR) => {
    const run = wearing("leakySack", { hero: "miller", level, floor })
    const [foe] = foesOf(run)
    if (foe) foe.health = 10_000
    const { x } = run.hero
    const { quake } = waitsOf(run.stats)
    play(run, { attack: true }, isFull ? quake + 10 : 1)
    const events = play(run, {}, 90)
    const booms = events.flatMap((event) =>
      event.type === "knack" && event.what === "boom" ? [event.x] : [],
    )
    return { run, booms, foe, moved: Math.abs(run.hero.x - x) }
  }

  it("blows up flour on both sides of a full smash, and more of it at each level", () => {
    for (const level of [1, 2, 3]) {
      const { booms, run } = smash(level, true, "#......@.......#")
      expect(booms.filter((x) => x < run.hero.x)).toHaveLength(level)
      expect(booms.filter((x) => x > run.hero.x)).toHaveLength(level)
    }
    expect(smash(0).booms).toEqual([])
  })

  it("does nothing at a mere shove", () => {
    expect(smash(3, false).booms).toEqual([])
  })

  it("goes off from the near ones to the far ones, and reaches whom the smash doesn't", () => {
    const { booms } = smash(3, true, "#......@.......#")
    const middle = (Math.min(...booms) + Math.max(...booms)) / 2
    const far = booms.map((x) => Math.round(Math.abs(x - middle)))
    expect(far).toEqual(far.toSorted((a, b) => a - b))
    const healthAfter = (level: number) =>
      smash(level, true, "#.@.......c....#").foe.health
    expect(healthAfter(3)).toBeLessThan(healthAfter(0))
  })

  it("neither throws him about nor costs him a handful", () => {
    const { run, moved } = smash(3, true, "#......@.......#")
    expect(moved).toBeLessThan(2 * CELL)
    const without = smash(0, true, "#......@.......#")
    expect(moved).toBeCloseTo(without.moved)
    const handfulsOf = (one: typeof run) =>
      (one.hero.knack as MillerKnack).handfuls
    expect(handfulsOf(run)).toBe(handfulsOf(without.run))
  })

  it("leaves none beyond a wall", () => {
    const { booms } = smash(3, true, "#......@.#.....#")
    expect(Math.max(...booms)).toBeLessThan(9 * CELL)
  })
})
