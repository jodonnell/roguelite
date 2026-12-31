import { describe, expect, it } from "vitest"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { Levels } from "@/src/sim/upgrades"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

const heroNames = Object.keys(heroes) as HeroName[]
const statsWith = (hero: HeroName, levels: Levels) =>
  statsOf({ name: "Wren", hero, quirk: "storyteller" }, levels)

/** What the plain feathers next to the hen come to, once all are lit. */
const NEAR: Levels = { whetstone: 5, porridge: 5, quiltedVest: 5 }
/** The plain ones farther out as well. */
const ALL: Levels = {
  ...NEAR,
  heavyHandle: 6,
  secondBreakfast: 6,
  ironPetticoat: 5,
}

/** What a stomp takes, and most others of the first foes take no more. */
const ORDINARY = 16

describe("the strength of a family", () => {
  it("is much less than that of its heroes, to begin with", () => {
    for (const hero of heroNames) {
      const born = statsWith(hero, {})
      const { stats } = heroes[hero]
      expect(born.health, hero).toBeLessThan(stats.health * 0.85)
      expect(born.damage, hero).toBeLessThan(stats.damage * 0.75)
      expect(born.harm, hero).toBeGreaterThan(stats.harm * 1.2)
    }
  })

  it("still lets each of its heroes stand up after two ordinary hits", () => {
    for (const hero of heroNames) {
      const { health, harm } = statsWith(hero, {})
      const run = wearing("whetstone", { level: 0, floor: "#.@............#" })
      run.stats.harm = harm
      run.hero.health = health
      for (let hit = 0; hit < 2; hit += 1) {
        run.hero.safeSteps = 0
        hurtHero(run, ORDINARY, run.hero.x + 1)
      }
      expect(run.hero.health, hero).toBeGreaterThan(0)
    }
  })

  it("is about that of its heroes, once the plain feathers near the hen are lit", () => {
    for (const hero of heroNames) {
      const near = statsWith(hero, NEAR)
      const { stats } = heroes[hero]
      expect(near.damage / stats.damage, hero).toBeCloseTo(1, 1)
      expect(near.harm / stats.harm, hero).toBeCloseTo(1, 1)
      expect(near.health / stats.health, hero).toBeGreaterThan(0.7)
      expect(near.health / stats.health, hero).toBeLessThan(1.7)
    }
  })

  it("is twice as much and more, with all the plain ones", () => {
    for (const hero of heroNames) {
      const all = statsWith(hero, ALL)
      const { stats } = heroes[hero]
      expect(all.damage, hero).toBeGreaterThan(stats.damage * 1.8)
      expect(all.health, hero).toBeGreaterThan(stats.health * 1.4)
      expect(all.harm, hero).toBeLessThan(stats.harm)
    }
  })
})

describe("a lucky blow", () => {
  /** What each of many blows takes. */
  const blows = (level: number) => {
    const run = wearing("luckyPenny", { level, floor: "#..@.c.........#" })
    const [foe] = foesOf(run)
    return Array.from({ length: 200 }, () => {
      foe.health = 1000
      run.events = []
      hurtFoe(run, foe, 10, 1, { kind: "swing" })
      return {
        lost: 1000 - foe.health,
        isLucky: doneBy(run.events, "luckyPenny").includes("lucky"),
      }
    })
  }

  it("never comes to who hasn't got the penny", () => {
    expect(blows(0).some(({ isLucky }) => isLucky)).toBe(false)
  })

  it("takes twice as much, and is told of", () => {
    const [plain] = blows(0)
    for (const { lost, isLucky } of blows(3)) {
      expect(lost).toBeCloseTo(plain.lost * (isLucky ? 2 : 1))
    }
  })

  it("comes more often at each level", () => {
    const often = [1, 3, 5].map(
      (level) => blows(level).filter(({ isLucky }) => isLucky).length,
    )
    expect(often[0]).toBeGreaterThan(0)
    expect(often[1]).toBeGreaterThan(often[0])
    expect(often[2]).toBeGreaterThan(often[1])
  })
})
