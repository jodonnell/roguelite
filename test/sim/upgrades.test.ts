import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { buy, costOf, createLegacy, endRun, isOpen } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { FEATHERS, type Upgrade } from "@/src/sim/upgrades/upgrade"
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
  const { needs }: Upgrade = upgrades[name]
  if (needs?.type === "lit") {
    legacy.levels[needs.upgrade as UpgradeName] = needs.level
  } else if (needs?.type === "bosses") legacy.bosses = needs.count
  else if (needs) {
    endRun(legacy, { ...run, heir: { ...heir, hero: needs.hero } })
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

  it.each(names)("costs more each time, until %s is complete", (name) => {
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
  const closed = names.filter((name) => (upgrades[name] as Upgrade).needs)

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

  it("waits for something that can come to be", () => {
    for (const name of closed) {
      const { needs }: Upgrade = upgrades[name]
      if (needs?.type !== "lit") continue
      expect(names).toContain(needs.upgrade)
      const { levels } = upgrades[needs.upgrade as UpgradeName]
      expect(needs.level).toBeLessThanOrEqual(levels)
      // One closed thing behind another would be too far away.
      expect(closed).not.toContain(needs.upgrade)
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
      expect(brings, name).toHaveLength(levels)
      // There is no room for more on the page.
      for (const line of brings) expect(line.length, line).toBeLessThan(84)
      expect(blurb.length, blurb).toBeLessThan(76)
    }
  })

  it.each(names)("%s changes its heroes at every level", (name) => {
    const { onlyFor }: Upgrade = upgrades[name]
    for (const hero of Object.keys(heroes) as HeroName[]) {
      if (onlyFor && onlyFor !== hero) {
        const without = statsOf({ ...heir, hero }, {})
        expect(statsOf({ ...heir, hero }, { [name]: 1 })).toEqual(without)
        continue
      }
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
