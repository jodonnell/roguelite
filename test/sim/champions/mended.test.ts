import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { isAt, meet, untilTrick } from "./arena"

/** What a blow of this strength takes from it now. */
const takenBy = (run: Run, foe: Foe, blow: number) => {
  const { health } = foe
  hurtFoe(run, foe, blow, 1, { isLight: true })
  return health - foe.health
}

describe("Sir Hardback", () => {
  it("gets its teeth stuck in the floor, and is soft for as long", () => {
    const { run, hero, foe } = meet("biter", { above: 5, aside: 2 })
    untilTrick(run, foe)
    hero.safeSteps = 1e6
    playUntil(run, () => foe.dazedSteps > 0)
    expect(foe.y).toBe(hero.y)
    expect(takenBy(run, foe, 10)).toBeGreaterThan(10)
    expect(foe.dazedSteps).toBeGreaterThan(60)
  })

  it("isn't stopped by a floor that it only grazes", () => {
    const { run, hero, foe } = meet("biter", { above: 1, aside: 7 })
    untilTrick(run, foe)
    hero.safeSteps = 1e6
    playUntil(run, isAt(foe, "strike"))
    playUntil(run, () => foe.mood !== "strike")
    expect(foe.dazedSteps).toBe(0)
  })
})

describe("Old Cornerstone", () => {
  const stonesIn = (run: Run) =>
    run.shots.filter(({ look }) => look === "masonry")
  const begin = () => {
    const met = meet("buttress")
    untilTrick(met.run, met.foe)
    met.hero.safeSteps = 1e6
    return met
  }

  it("has stones fall before it, one farther away with each bang", () => {
    const { run, foe } = begin()
    const { facing } = foe
    const far: number[] = []
    const seen = new Set<object>()
    playUntil(run, () => {
      for (const stone of stonesIn(run)) {
        if (seen.has(stone)) continue
        seen.add(stone)
        far.push((stone.x - foe.x) * facing)
      }
      return foe.mood === "rest"
    })
    expect(far.length).toBeGreaterThan(2)
    expect(Math.min(...far)).toBeGreaterThan(foe.width / 2)
  })

  it("has each stone seen up there before it falls", () => {
    const { run } = begin()
    playUntil(run, () => stonesIn(run).length > 0)
    const [stone] = stonesIn(run)
    const { y } = stone
    play(run, {}, 30)
    expect(stone.y).toBe(y)
  })

  it("harms nobody who has got behind it", () => {
    const { run, hero, foe } = begin()
    playUntil(run, () => {
      hero.x = foe.x - foe.facing * (foe.width / 2 + CELL)
      hero.safeSteps = 0
      return foe.mood === "rest"
    })
    expect(hero.health).toBe(run.stats.health)
  })
})

describe("The Complete Works", () => {
  it("draws its gusts back in, and is blown open by them", () => {
    const { run, hero, foe } = meet("omnibus", { aside: 8 })
    untilTrick(run, foe)
    hero.safeSteps = 1e6
    playUntil(run, () => run.shots.length > 0)
    const gust = run.shots.find(({ vx }) => vx < 0)!
    playUntil(run, () => gust.vx > 0)
    expect(foe.x - gust.x).toBeGreaterThan(4 * CELL)
    playUntil(run, () => foe.dazedSteps > 0)
    expect(run.shots).not.toContain(gust)
    expect(takenBy(run, foe, 10)).toBeGreaterThan(10)
  })
})
