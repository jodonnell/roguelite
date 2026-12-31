import { describe, expect, it } from "vitest"
import { cakeOf } from "@/src/sim/champions/crumbailiff"
import { prizeOf } from "@/src/sim/champions/crown"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { play, playUntil } from "../play"
import { isAt, meet, untilTrick } from "./arena"

const offered = () => meet("crumbailiff", { aside: 7, isAtPeace: true })

/** Stands at the cake until it is eaten. */
const eat = (run: Run, foe: Foe) => {
  play(run, {}, 60)
  const { x, y } = cakeOf(foe, run)
  Object.assign(run.hero, { x, y, vx: 0 })
  playUntil(run, () => foe.reign?.pact === "taken", {}, 120)
}

/** How large its pin gets in one throw, with the hero out of the way. */
const largest = (run: Run, foe: Foe) => {
  untilTrick(run, foe)
  run.hero.safeSteps = 1e6
  let size = 0
  playUntil(run, () => {
    const [pin] = kindOf("crumbailiff").parts?.(foe) ?? []
    const its = foe.reign?.dough ?? 0
    if (pin || its) size = Math.max(size, its)
    return foe.mood === "rest"
  })
  return size
}

describe("the bargain of Chancellor Shortcrust", () => {
  it("leaves the hero in peace, until it is answered", () => {
    const { run, hero, foe } = offered()
    play(run, {}, 600)
    expect(foe.mood).toBe("idle")
    expect(hero.health).toBe(run.stats.health)
  })

  it("isn't taken by who only runs past", () => {
    const { run, hero, foe } = offered()
    play(run, {}, 60)
    hero.x = cakeOf(foe, run).x - 2 * CELL
    playUntil(run, () => hero.x > foe.x, { right: true })
    expect(foe.reign?.pact).toBe("offered")
  })

  it("heals at once, and then there is no cake at the end", () => {
    const { run, hero, foe } = offered()
    hero.health = 20
    eat(run, foe)
    expect(hero.health).toBeGreaterThan(run.stats.health / 2)
    expect(prizeOf(run, foe).hasCake).toBe(false)
  })

  it("is refused with a blow, and the cake is won with the fight", () => {
    const { run, foe } = offered()
    play(run, {}, 60)
    hurtFoe(run, foe, 1, 1)
    expect(foe.reign?.pact).toBe("refused")
    playUntil(run, isAt(foe, "windup"))
    expect(prizeOf(run, foe).hasCake).toBe(true)
  })

  it("has interest: the pin gets larger than without it", () => {
    const refused = meet("crumbailiff", { aside: 7 })
    const { run, foe } = offered()
    eat(run, foe)
    expect(largest(run, foe)).toBeGreaterThan(
      largest(refused.run, refused.foe) * 1.2,
    )
  })
})

describe("the pin of Chancellor Shortcrust", () => {
  const thrown = () => {
    const met = meet("crumbailiff", { aside: 5 })
    untilTrick(met.run, met.foe)
    met.hero.safeSteps = 1e6
    playUntil(met.run, isAt(met.foe, "strike"))
    return met
  }

  it("comes back larger than it went", () => {
    const { run, foe } = thrown()
    const began = foe.reign?.dough ?? 0
    playUntil(run, () => foe.mood !== "strike")
    expect(foe.reign?.dough).toBeGreaterThan(began)
    expect(foe.dazedSteps).toBe(0)
  })

  it("rolls over it, if it is hit while it waits with open arms", () => {
    const { run, foe } = thrown()
    play(run, {}, 10)
    hurtFoe(run, foe, 1, 1)
    hurtFoe(run, foe, 1, 1)
    playUntil(run, () => foe.mood !== "strike")
    expect(foe.dazedSteps).toBeGreaterThan(60)
  })
})
