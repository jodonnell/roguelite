import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { meet, untilTrick } from "./arena"

const sproutsIn = (run: Run) =>
  run.shots.filter(({ look }) => look === "sprout")

/** It has sown a whole row, which has just come up. */
const untilSown = () => {
  const met = meet("dandelord", { aside: 4, above: 3 })
  untilTrick(met.run, met.foe)
  met.hero.safeSteps = 1e6
  playUntil(met.run, () => met.foe.mood === "rest")
  playUntil(
    met.run,
    () =>
      sproutsIn(met.run).length > 0 &&
      !met.run.shots.some(({ look }) => look === "pip"),
  )
  return met
}

const blow = (run: Run, foe: Foe) => hurtFoe(run, foe, 1, 1)

describe("The Earl of Weeds", () => {
  it("keeps out of reach of whoever stands on the floor", () => {
    const { run, hero, foe } = meet("dandelord", { aside: 5, above: 1 })
    hero.safeSteps = 1e6
    play(run, {}, 200)
    expect(hero.y - foe.y).toBeGreaterThan(3 * CELL)
  })

  it("sows a row with gaps in it, wide enough to stand in", () => {
    const { run, hero } = untilSown()
    const at = sproutsIn(run)
      .map(({ x }) => x)
      .sort((a, b) => a - b)
    expect(at.length).toBeGreaterThan(2)
    const [{ width }] = sproutsIn(run)
    for (const [i, x] of at.slice(1).entries())
      expect(x - at[i] - width).toBeGreaterThan(hero.width)
  })

  it("sows on ledges too, if that is where its pips fall", () => {
    const { run, hero, foe } = meet("dandelord", {
      aside: 2,
      above: 3,
      picture: `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............@...............#
#........--------------........#
#..............................#
#..............................#
#..............................#
################################
`,
    })
    const ledge = hero.y
    hero.safeSteps = 1e6
    playUntil(run, () => foe.mood === "rest", {}, 600)
    playUntil(run, () => !run.shots.some(({ look }) => look === "pip"))
    const weeds = sproutsIn(run)
    expect(weeds.length).toBeGreaterThan(2)
    expect(weeds.every(({ y }) => y === ledge)).toBe(true)
  })

  it("has weeds that hurt nobody until they are ripe", () => {
    const { run, hero } = untilSown()
    const [weed] = sproutsIn(run)
    Object.assign(hero, { x: weed.x, safeSteps: 0 })
    const { waits = 0, age } = weed
    play(run, {}, Math.floor(waits - age) - 2)
    expect(hero.health).toBe(run.stats.health)
    play(run, {}, 10)
    expect(hero.health).toBeLessThan(run.stats.health)
  })

  it("is hit by the fluff of what is mown", () => {
    const { run, hero, foe } = untilSown()
    const [weed] = sproutsIn(run)
    Object.assign(hero, { x: weed.x - CELL, facing: 1 })
    const { health } = foe
    play(run, { attack: true }, 12)
    expect(run.shots).not.toContain(weed)
    playUntil(run, () => foe.health < health, {}, 90)
  })

  it("only sheds a little when it is hit before it has sown", () => {
    const { run, foe } = meet("dandelord", { aside: 1 })
    for (let i = 0; i < 3; i += 1) {
      blow(run, foe)
      play(run, {}, 20)
      expect(foe.attack).not.toBe("bald")
    }
    playUntil(run, () => foe.mood === "strike", {}, 300)
  })

  it("has nothing to fly with once its hair is gone", () => {
    const { run, hero, foe } = meet("dandelord", { aside: 4, above: 3 })
    hero.safeSteps = 1e6
    playUntil(run, () => foe.mood === "strike", {}, 300)
    playUntil(run, () => foe.mood === "rest")
    for (let i = 0; i < 3; i += 1) blow(run, foe)
    playUntil(run, () => foe.dazedSteps > 0)
    expect(foe.y).toBe(hero.y)
    // Nor does a blow get it up again.
    blow(run, foe)
    play(run, {}, 40)
    expect(foe.y).toBe(hero.y)
    // And then it grows again.
    playUntil(run, () => hero.y - foe.y > 3 * CELL)
  })
})
