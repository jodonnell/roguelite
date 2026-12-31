import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { buy, costOf, createLegacy, endRun, isOpen } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import {
  beforeOf,
  branchOf,
  heroOf,
  namesIn,
  needOf,
} from "@/src/sim/upgrades/tree"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import { createOldFamily } from "./family"
import { newRun, play, playUntil, runIn } from "./play"

const names = Object.keys(upgrades) as UpgradeName[]
const heir: Heir = { name: "Wren", hero: "bellguard", quirk: "storyteller" }

/** An old family in which nobody was of a kind that an upgrade waits for. */
const strangers = () =>
  createOldFamily().family.map((one) => ({
    ...one,
    hero: "nobody" as HeroName,
  }))
const rich = () => ({
  ...createOldFamily(),
  family: strangers(),
  gold: 1_000_000,
})

const run = newRun()
/** A family that has done all that opens an upgrade, and nothing more. */
const readyFor = (name: UpgradeName) => {
  const legacy = rich()
  const need = needOf(name)
  const branch = namesIn(branchOf(name))
  const others = branch.slice(0, branch.indexOf(name))
  if (need?.type === "gone") {
    endRun(legacy, { ...run, heir: { ...heir, hero: need.hero } })
  }
  if (need?.type === "bosses") legacy.bosses = need.count
  for (const other of others) legacy.levels[other] = 1
  const before = beforeOf(name)
  if (before && need?.type === "before") legacy.levels[before] = need.level
  if (need?.type === "lights" || need?.type === "whole") {
    for (const other of others) legacy.levels[other] = upgrades[other].levels
  }
  return legacy
}

describe("buying an upgrade", () => {
  it("takes its price and gives a level", () => {
    const legacy = rich()
    const price = costOf(legacy, "porridge")
    expect(buy(legacy, "porridge")).toBe(true)
    expect(legacy.gold).toBe(rich().gold - (price ?? 0))
    expect(legacy.levels.porridge).toBe(1)
  })

  it("isn't done without enough gold", () => {
    const legacy = createOldFamily()
    legacy.gold = (costOf(legacy, "porridge") ?? 0) - 1
    const before = structuredClone(legacy)
    expect(buy(legacy, "porridge")).toBe(false)
    expect(legacy).toEqual(before)
  })

  const ending = names.filter((name) => upgrades[name].levels < Infinity)
  it.each(ending)("costs more each time, until %s is complete", (name) => {
    const legacy = readyFor(name)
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

describe("an upgrade that is closed", () => {
  const closed = names.filter((name) => needOf(name))

  it("can't be bought, whatever is paid, until it opens", () => {
    for (const name of closed) {
      const legacy = rich()
      expect(isOpen(legacy, name), name).toBe(false)
      expect(costOf(legacy, name)).toBe(null)
      expect(buy(legacy, name)).toBe(false)
      expect(legacy).toEqual(rich())
      expect(isOpen(readyFor(name), name), name).toBe(true)
      expect(buy(readyFor(name), name)).toBe(true)
    }
  })

  it("opens a few to the first heirs, and more to each of the next", () => {
    const legacy = createLegacy(1)
    const open = strangers().map((ancestor) => {
      legacy.family.push(ancestor)
      return names.filter((name) => isOpen(legacy, name)).length
    })
    expect(open[0]).toBeGreaterThan(2)
    expect(open[0]).toBeLessThan(5)
    expect(open[2]).toBeGreaterThan(open[1])
    expect(open[1]).toBeGreaterThan(open[0])
    const free = names.filter((name) => !closed.includes(name))
    expect(open.at(-1)).toBe(free.length)
  })
})

describe("the upgrades", () => {
  it("do the same in whatever order they were bought", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const all = names.map((name) => [name, 1] as const)
      const there = statsOf({ ...heir, hero }, Object.fromEntries(all))
      const back = Object.fromEntries(all.toReversed())
      expect(statsOf({ ...heir, hero }, back)).toEqual(there)
    }
  })

  it("say what each level brings, in a line of its own", () => {
    for (const { name, levels, brings, blurb } of Object.values(upgrades)) {
      expect(brings, name).toHaveLength(levels < Infinity ? levels : 1)
      // There is no room for more on the page.
      for (const line of brings) expect(line.length, line).toBeLessThan(84)
      expect(blurb.length, blurb).toBeLessThan(76)
    }
  })

  it.each(names)("%s changes its heroes at every level", (name) => {
    const onlyFor = heroOf(name)
    const { change, levels }: Upgrade = upgrades[name]
    // What it does then is a trick, which has a test of its own.
    if (!change) return
    for (const hero of Object.keys(heroes) as HeroName[]) {
      if (onlyFor && onlyFor !== hero) {
        const without = statsOf({ ...heir, hero }, {})
        expect(statsOf({ ...heir, hero }, { [name]: 1 })).toEqual(without)
        continue
      }
      let last = statsOf({ ...heir, hero }, {})
      for (let level = 1; level <= Math.min(levels, 5); level += 1) {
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

  it("let the hero dash through harm, and later twice in the air", () => {
    const isHurtInDash = (level: number) => {
      const run = runWith("swallowRibbon", level)
      play(run, { dash: true }, 2)
      expect(run.hero.move).toBe("dash")
      return hurtHero(run, 1, 0)
    }
    expect(isHurtInDash(0)).toBe(true)
    expect(isHurtInDash(1)).toBe(false)

    const dashesAt = (level: number) =>
      runWith("swallowRibbon", level).stats.dashes
    expect(dashesAt(1)).toBe(dashesAt(0))
    expect(dashesAt(2)).toBe(dashesAt(0) + 1)
  })
})
