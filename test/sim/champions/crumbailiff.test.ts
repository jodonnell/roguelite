import { describe, expect, it } from "vitest"
import { hurtFoe } from "@/src/sim/hurt"
import { play, playUntil } from "../play"
import { isAt, meet, untilTrick } from "./arena"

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

  it("is a danger to nobody else once it comes home to flatten him", () => {
    const { run, hero, foe } = thrown()
    play(run, {}, 20)
    hurtFoe(run, foe, 1, 1)
    hurtFoe(run, foe, 1, 1)
    hero.safeSteps = 0
    // It rolls right through who stands in its way.
    hero.x = foe.aimX - foe.facing * 20
    playUntil(run, () => foe.dazedSteps > 0, {}, 40)
    expect(hero.health).toBe(run.stats.health)
  })
})
