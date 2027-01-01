import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { type Ringer, statsOf } from "@/src/sim/ringers"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { buy, costOf, createLegacy, endRun, isOpen } from "@/src/sim/legacy"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import {
  beforeOf,
  branchOf,
  heroOf,
  namesIn,
  needOf,
} from "@/src/sim/upgrades/tree"
import { sayNumber } from "@/src/sim/upgrades/numbers"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import { createOldFamily } from "./family"
import { newRun, play, playUntil, runIn } from "./play"

const names = Object.keys(upgrades) as UpgradeName[]
const ringer: Ringer = { name: "Wren", hero: "bellguard", quirk: "storyteller" }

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
    endRun(legacy, { ...run, ringer: { ...ringer, hero: need.hero } })
  }
  if (need?.type === "deep") legacy.deepest = need.count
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

  it("has something of each kind of strength open as soon as the first ringer has gone", () => {
    const legacy = createLegacy(1)
    legacy.family = strangers().slice(0, 1)
    for (const name of ["whetstone", "porridge", "quiltedVest"] as const) {
      expect(isOpen(legacy, name), name).toBe(true)
    }
  })
})

describe("the upgrades", () => {
  it("do the same in whatever order they were bought", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const all = names.map((name) => [name, 1] as const)
      const there = statsOf({ ...ringer, hero }, Object.fromEntries(all))
      const back = Object.fromEntries(all.toReversed())
      expect(statsOf({ ...ringer, hero }, back)).toEqual(there)
    }
  })

  it("say what they do in a few words that a player would use", () => {
    for (const { name, does, joke } of Object.values(upgrades)) {
      expect(does.split(" ").length, does).toBeLessThanOrEqual(8)
      expect(does, name).not.toMatch(/\b(foe|foes|every \w+(th|rd)|chance)\b/)
      expect(joke.length, joke).toBeLessThan(60)
    }
  })

  it("show a number that grows, or say what each level brings", () => {
    for (const upgrade of Object.values(upgrades)) {
      const { name, levels, brings, shows }: Upgrade = upgrade
      expect(brings === undefined, name).toBe(shows !== undefined)
      if (brings) expect(brings, name).toHaveLength(levels)
      // There is no room for more on the page.
      for (const line of brings ?? []) {
        expect(line.length, line).toBeLessThan(70)
      }
    }
  })

  it("show another number at each level, if they are plain strength", () => {
    for (const name of names) {
      const { shows, levels }: Upgrade = upgrades[name]
      if (!shows) continue
      const said = Array.from({ length: Math.min(levels, 6) + 1 }, (_, level) =>
        sayNumber(shows, statsOf(ringer, { [name]: level })),
      )
      expect(new Set(said).size, `${name}: ${said}`).toBe(said.length)
    }
  })

  it("pay gold in one place only", () => {
    const plain = statsOf(ringer, {})
    const paying = names.filter(
      (name) =>
        statsOf(ringer, { [name]: 1 }).goldShare !== plain.goldShare ||
        statsOf(ringer, { [name]: 1 }).coinReach !== plain.coinReach,
    )
    expect(paying).toEqual(["deepPurse"])
  })

  it("bring more of a fallen purse home with the same purse, and never more than half", () => {
    const shareWith = (levels: Levels) => statsOf(ringer, levels).homeShare
    const plain = shareWith({})
    expect(names.filter((name) => shareWith({ [name]: 1 }) !== plain)).toEqual([
      "deepPurse",
    ])
    const { levels } = upgrades.deepPurse
    expect(shareWith({ deepPurse: levels })).toBeCloseTo(0.5)
    expect(shareWith({ deepPurse: levels - 1 })).toBeLessThan(0.45)
  })

  it("say of the purse what it does", () => {
    const { goldShare, homeShare } = statsOf(ringer, {})
    upgrades.deepPurse.brings?.forEach((line, i) => {
      const now = statsOf(ringer, { deepPurse: i + 1 })
      const more = Math.round((now.goldShare / goldShare - 1) * 100)
      expect(line).toContain(`${more}% more gold`)
      expect(now.homeShare).toBeGreaterThan(homeShare)
      expect(line).toContain(`${Math.round(now.homeShare * 100)}%`)
    })
  })

  it.each(names)("%s changes its heroes at every level", (name) => {
    const onlyFor = heroOf(name)
    const { change, levels }: Upgrade = upgrades[name]
    // What it does then is a trick, which has a test of its own.
    if (!change) return
    for (const hero of Object.keys(heroes) as HeroName[]) {
      if (onlyFor && onlyFor !== hero) {
        const without = statsOf({ ...ringer, hero }, {})
        expect(statsOf({ ...ringer, hero }, { [name]: 1 })).toEqual(without)
        continue
      }
      // The first level of this one puts something down, and the others are stats.
      const from = name === "dogEar" ? 2 : 1
      let last = statsOf({ ...ringer, hero }, {})
      for (let level = from; level <= Math.min(levels, 5); level += 1) {
        const next = statsOf({ ...ringer, hero }, { [name]: level })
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
    runIn(ROOM, { ringer, stats: statsOf(ringer, { [name]: level }) })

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

  it("let the hero dash through harm", () => {
    const isHurtInDash = (level: number) => {
      const run = runWith("swallowRibbon", level)
      play(run, { dash: true }, 2)
      expect(run.hero.move).toBe("dash")
      return hurtHero(run, 1, 0)
    }
    expect(isHurtInDash(0)).toBe(true)
    expect(isHurtInDash(1)).toBe(false)
  })

  it("let the hero dash twice in a row, and then no more for a while", () => {
    /** How many there are before it has to rest for the first time. */
    const dashesIn = (level: number) => {
      const run = runWith("secondWind", level)
      let count = 0
      let last = 0
      while (count === 0 || run.step - last < run.stats.dashRest / 2) {
        const events = play(run, { dash: run.step % 2 === 0 }, 1)
        if (!events.some(({ type }) => type === "dash")) continue
        last = run.step
        count += 1
      }
      return count
    }
    expect(dashesIn(0)).toBe(1)
    expect(dashesIn(1)).toBe(2)
    expect(dashesIn(2)).toBe(3)
  })

  it("bring a pie that heals once a room is cleared, and not before", () => {
    const healed = (level: number) => {
      const run = runWith("warmPie", level)
      run.hero.health = 1
      const { foes } = run.rooms[run.at]
      const [first, last] = [foes[0], { ...foes[0], id: 999 }]
      foes.push(last)
      last.stunSteps = 1e6
      hurtFoe(run, first, first.health, 1)
      play(run, {}, STEPS_PER_SECOND)
      expect(run.hero.health).toBe(1)
      hurtFoe(run, last, last.health, 1)
      const events = play(run, {}, STEPS_PER_SECOND)
      // It comes by itself, and what it says is what it does.
      const pies = events.filter(({ type }) => type === "cake")
      expect(pies).toHaveLength(level > 0 ? 1 : 0)
      if (level > 0)
        expect(pies).toMatchObject([{ value: run.hero.health - 1 }])
      return run.hero.health
    }
    expect(healed(0)).toBe(1)
    expect(healed(1)).toBeGreaterThan(1)
    expect(healed(3)).toBeGreaterThan(healed(1))
  })
})
