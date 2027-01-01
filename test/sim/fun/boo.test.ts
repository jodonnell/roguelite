import { describe, expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { setMood } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { booOf, foesIn, press, trying } from "./play"

/** One that is about to charge at the hero, with a friend right behind it. */
const about = (hero: HeroName = "bellguard"): Run => {
  const run = trying("boo", hero, [
    ["candleback", 180],
    ["sloshpot", 400],
  ])
  const [charger, friend] = foesIn(run)
  charger.facing = -1
  setMood(charger, "windup")
  charger.moodSteps = 10
  friend.stunSteps = 400
  friend.health = 400
  return run
}
const names = Object.keys(heroes) as HeroName[]

describe("a shout", () => {
  it.each(names)("turns a blow against its friends: %s", (hero) => {
    const run = about(hero)
    const [charger, friend] = foesIn(run)
    const { health } = run.hero
    press(run, { down: true })
    expect(booOf(run).frights.map(({ foe }) => foe)).toEqual([charger.id])
    press(run, {}, 90)
    expect(friend.health).toBeLessThan(400)
    expect(run.hero.health).toBe(health)
  })

  it("has one that has missed trip on into its friend", () => {
    const run = about()
    const [charger, friend] = foesIn(run)
    friend.x = charger.x + 300
    press(run, { down: true })
    // Its blow is over before it got there.
    setMood(charger, "rest")
    press(run, {}, 60)
    expect(friend.health).toBeLessThan(400)
  })

  it("has one that is alone fall over its own feet", () => {
    const run = about()
    const [charger] = foesIn(run)
    foesIn(run).pop()
    charger.health = 400
    press(run, { down: true })
    press(run, {}, 120)
    expect(charger.health).toBeLessThan(400)
  })

  it("does nothing to one that only walks about", () => {
    const run = about()
    setMood(foesIn(run)[0], "rest")
    press(run, { down: true })
    expect(booOf(run).frights).toEqual([])
    expect(booOf(run).rest).toBeGreaterThan(0)
  })

  it("isn't let out with nobody near", () => {
    const run = about()
    run.rooms[run.at].foes = []
    press(run, { down: true })
    expect(booOf(run).rest).toBe(0)
  })

  it("needs breath for the next one", () => {
    const run = about()
    press(run, { down: true })
    press(run)
    setMood(foesIn(run)[1], "windup")
    foesIn(run)[1].stunSteps = 0
    press(run, { down: true })
    expect(booOf(run).frightened).toBe(1)
  })

  it("leaves a lord cold", () => {
    const run = about()
    const lord = createFoe("tollcrab", 90, run.hero.x + 200, run.hero.y)
    run.rooms[run.at].foes = [lord]
    lord.attack = "scuttle"
    setMood(lord, "windup")
    press(run, { down: true })
    expect(booOf(run).frights).toEqual([])
  })
})
