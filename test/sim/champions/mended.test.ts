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

const rubbleIn = (run: Run) => run.shots.filter(({ look }) => look === "rubble")

describe("Old Cornerstone", () => {
  const untilRubble = () => {
    const met = meet("buttress")
    untilTrick(met.run, met.foe)
    met.hero.safeSteps = 1e6
    playUntil(met.run, () => rubbleIn(met.run).length > 0)
    return met
  }

  it("shakes a stone loose over the hero with each bang, which lies there", () => {
    const { run, hero } = untilRubble()
    const [stone] = rubbleIn(run)
    expect(Math.abs(stone.x - hero.x)).toBeLessThan(CELL)
    expect(stone.y).toBe(hero.y)
  })

  it("has that stone seen up there before it falls", () => {
    const { run, foe } = meet("buttress")
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    playUntil(run, () => run.shots.some(({ look }) => look === "masonry"))
    const [stone] = run.shots
    const { y } = stone
    play(run, {}, 30)
    expect(stone.y).toBe(y)
  })

  it("trips over it with the next ram, and lies there", () => {
    const { run, foe } = untilRubble()
    const { health } = foe
    playUntil(run, () => foe.dazedSteps > 0)
    expect(foe.health).toBeLessThan(health)
    expect(takenBy(run, foe, 5)).toBeGreaterThan(5)
  })

  it("hurts nobody with a stone that lies there", () => {
    const { run, hero, foe } = untilRubble()
    const [stone] = rubbleIn(run)
    run.rooms[run.at].foes = [
      { ...foe, x: 30 * CELL, health: 1, stunSteps: 1e4 },
    ]
    run.shots = [stone]
    Object.assign(hero, { x: stone.x, safeSteps: 0 })
    const { health } = hero
    play(run, {}, 60)
    expect(hero.health).toBe(health)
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
