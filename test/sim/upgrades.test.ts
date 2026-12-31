import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { buy, costOf, createLegacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { FEATHERS } from "@/src/sim/upgrades/upgrade"
import { play, playUntil, runIn } from "./play"

const names = Object.keys(upgrades) as UpgradeName[]
const heir: Heir = { name: "Wren", hero: "bellguard", quirk: "storyteller" }

const rich = () => ({ ...createLegacy(1), gold: 1_000_000 })

describe("buying an upgrade", () => {
  it("takes its price and gives a level", () => {
    const legacy = rich()
    const price = costOf(legacy, "porridge")
    expect(buy(legacy, "porridge")).toBe(true)
    expect(legacy.gold).toBe(rich().gold - (price ?? 0))
    expect(legacy.levels.porridge).toBe(1)
  })

  it("isn't done without enough gold", () => {
    const legacy = createLegacy(1)
    legacy.gold = (costOf(legacy, "porridge") ?? 0) - 1
    const before = structuredClone(legacy)
    expect(buy(legacy, "porridge")).toBe(false)
    expect(legacy).toEqual(before)
  })

  it.each(names)("costs more each time, until %s is complete", (name) => {
    const legacy = rich()
    let last = 0
    while (costOf(legacy, name) !== null) {
      const cost = costOf(legacy, name) ?? 0
      expect(cost).toBeGreaterThan(last)
      last = cost
      buy(legacy, name)
    }
    expect(legacy.levels[name]).toBe(upgrades[name].levels)
    expect(buy(legacy, name)).toBe(false)
  })
})

describe("the upgrades", () => {
  it.each(names)("%s changes every hero at every level", (name) => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      let last = statsOf({ ...heir, hero }, {})
      for (let level = 1; level <= upgrades[name].levels; level += 1) {
        const next = statsOf({ ...heir, hero }, { [name]: level })
        expect(next, `${hero} at level ${level}`).not.toEqual(last)
        last = next
      }
    }
  })

  const ROOM = `
################
#..............#
#..............#
#..............#
#..............#
#..............#
#......@..c....#
################
`
  const runWith = (name: UpgradeName, level = upgrades[name].levels) =>
    runIn(ROOM, { heir, stats: statsOf(heir, { [name]: level }) })

  it("heal a little for each foe that falls, with the thimble", () => {
    const run = runWith("honeyThimble")
    run.hero.health = 10
    const [foe] = run.rooms[run.at].foes
    hurtFoe(run, foe, foe.health, 1)
    expect(run.hero.health).toBeGreaterThan(10)
  })

  it("hurt what stands near when a plunge lands, with the heels", () => {
    const land = (level: number) => {
      const run = runWith("heavyHeels", level)
      const [foe] = run.rooms[run.at].foes
      foe.mood = "rest"
      foe.moodSteps = -10_000
      foe.x = run.hero.x + 2.5 * CELL
      const { health } = foe
      run.hero.y -= 3 * CELL
      run.hero.isGrounded = false
      play(run, {}, 1)
      play(run, { down: true, attack: true }, 1)
      playUntil(run, ({ hero }) => hero.isGrounded)
      play(run, {}, 2)
      return health - foe.health
    }
    expect(land(0)).toBe(0)
    expect(land(upgrades.heavyHeels.levels)).toBeGreaterThan(0)
  })

  it("let the hero dash, and later dash through harm", () => {
    const isHurtInDash = (level: number) => {
      const run = runWith("swallowRibbon", level)
      play(run, { dash: true }, 2)
      expect(run.hero.move).toBe("dash")
      return hurtHero(run, 1, 0)
    }
    expect(isHurtInDash(1)).toBe(true)
    expect(isHurtInDash(2)).toBe(false)
  })
})

describe("the feathers of the upgrades", () => {
  const taken = Object.values(upgrades).map(({ feather }) => feather)

  it("are there, in the tail", () => {
    for (const feather of taken) {
      expect(Number.isInteger(feather)).toBe(true)
      expect(feather).toBeGreaterThanOrEqual(0)
      expect(feather).toBeLessThan(FEATHERS)
    }
  })

  it("are never shared by two", () => {
    expect(new Set(taken).size).toBe(taken.length)
  })
})
