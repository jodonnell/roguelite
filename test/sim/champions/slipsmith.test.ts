import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { sendHome } from "@/src/sim/stepFoes"
import { dodges } from "../dodger"
import { play, playUntil } from "../play"
import { isAt, meet } from "./arena"

/** It has slid through the hero, and has something of it. */
const untilRobbed = () => {
  const met = meet("slipsmith", { aside: 7 })
  playUntil(met.run, () => (met.foe.reign?.stolen ?? 0) > 0)
  return met
}

describe("Duke Butterhands", () => {
  it("takes some of the hero's health, but never all of it", () => {
    const { run, hero, foe } = meet("slipsmith", { aside: 7 })
    hero.health = 14
    playUntil(run, () => (foe.reign?.stolen ?? 0) > 0)
    expect(hero.health).toBeGreaterThan(0)
    expect(run.ending).toBeNull()
  })

  it("shows all that is lost, not only what the blow itself does", () => {
    const { run, hero, foe } = meet("slipsmith", { aside: 7 })
    const { health } = hero
    const events = playUntil(run, () => (foe.reign?.stolen ?? 0) > 0)
    const hurt = events.find(({ type }) => type === "heroHurt")
    expect(hurt).toMatchObject({ damage: health - hero.health })
  })

  it("runs away with that, and can be caught up with", () => {
    const { run, hero, foe } = untilRobbed()
    playUntil(run, () => foe.mood === "idle")
    const way = Math.sign(foe.x - hero.x)
    const { x } = foe
    play(run, {}, 20)
    expect((foe.x - x) * way).toBeGreaterThan(CELL / 2)
    expect(Math.abs(foe.vx)).toBeLessThan(run.stats.speed)
  })

  it("slides back under the hero once it is cornered", () => {
    const { run, hero, foe } = untilRobbed()
    hero.safeSteps = 1e6
    playUntil(run, isAt(foe, "windup"))
    const side = Math.sign(foe.x - hero.x)
    playUntil(run, isAt(foe, "strike"))
    playUntil(run, () => foe.mood !== "strike")
    expect(Math.sign(foe.x - hero.x)).toBe(-side)
  })

  it("drinks of it, and is the better for that", () => {
    const { run, hero, foe } = untilRobbed()
    hero.safeSteps = 1e6
    foe.health = 10
    const { stolen } = foe.reign!
    playUntil(run, () => foe.reign!.stolen < stolen, {}, 1500)
    expect(foe.health).toBeGreaterThan(10)
  })

  it("gives some of it back with each blow, and all of it at the end", () => {
    const { run, hero, foe } = untilRobbed()
    const { stolen } = foe.reign!
    const { health } = hero
    playUntil(run, () => foe.mood === "idle")
    hurtFoe(run, foe, 1, 1)
    const some = hero.health
    expect(some).toBeGreaterThan(health)
    expect(foe.reign!.stolen).toBeLessThan(stolen)
    hurtFoe(run, foe, 1e4, 1)
    expect(hero.health).toBeGreaterThanOrEqual(health + stolen)
    expect(some).toBeLessThan(hero.health)
  })

  it("keeps it when the hero only leaves the room", () => {
    const { foe } = untilRobbed()
    const [again] = sendHome([foe])
    expect(again.reign?.stolen).toBe(foe.reign?.stolen)
  })

  it("bumps into the wall if it has got nothing, and sees stars", () => {
    const { run, hero, foe } = meet("slipsmith", { aside: 7 })
    expect(dodges(run, () => foe.dazedSteps > 0)).toBe(true)
    expect(foe.reign?.stolen).toBe(0)
    expect(hero.health).toBe(run.stats.health)
  })
})
