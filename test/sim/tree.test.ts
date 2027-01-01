import { describe, expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import {
  buy,
  costOf,
  createLegacy,
  isGrown,
  isOpen,
  type Legacy,
} from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import {
  beforeOf,
  branchOf,
  heroOf,
  namesIn,
  needOf,
  PLUMES,
  priceOf,
} from "@/src/sim/upgrades/tree"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import { createOldFamily } from "./family"

const names = Object.keys(upgrades) as UpgradeName[]
const heroNames = Object.keys(heroes) as HeroName[]
const grownIn = (legacy: Legacy) =>
  names.filter((name) => isGrown(legacy, name))

/** A family that has sent ringers of all kinds, has won often, and is rich. */
const great = (): Legacy => ({
  ...createOldFamily(),
  family: heroNames.flatMap((hero) =>
    createOldFamily()
      .family.slice(0, 2)
      .map((one) => ({ ...one, hero })),
  ),
  bosses: 100,
  wins: 1,
  gold: 1e9,
})
const isEndless = (name: UpgradeName) => upgrades[name].levels === Infinity

describe("the branches", () => {
  it("each begin at the hen, and go on without two in one place", () => {
    for (const branch of [...Object.keys(PLUMES), ...heroNames]) {
      const places = namesIn(branch as HeroName).map(
        (name) => upgrades[name].place,
      )
      expect(new Set(places).size, branch).toBe(places.length)
      expect([...places].sort((a, b) => a - b)).toEqual(places)
      // On that of a hero, the first place is for its egg, if it has one.
      if (branch in PLUMES) expect(places[0], branch).toBe(0)
    }
  })

  it("have all the upgrades between them", () => {
    const all = [...Object.keys(PLUMES), ...heroNames].flatMap((branch) =>
      namesIn(branch as HeroName),
    )
    expect(all.toSorted()).toEqual(names.toSorted())
  })

  it("of a hero are for that hero alone", () => {
    for (const name of names) {
      const branch = branchOf(name)
      expect(heroOf(name)).toBe(branch in heroes ? branch : null)
    }
  })
})

describe("the tail", () => {
  it("is small and clear for a new family", () => {
    const legacy = createLegacy(1)
    const plumes = grownIn(legacy).filter((name) => heroOf(name) === null)
    expect(plumes).toHaveLength(Object.keys(PLUMES).length)
  })

  it("has the eggs of those heroes from the start who hatch when they are paid for", () => {
    const legacy = createLegacy(1)
    const eggs = names.filter((name) => upgrades[name].hatches)
    expect(eggs).toHaveLength(5)
    for (const name of eggs) expect(isOpen(legacy, name), name).toBe(true)
    const others = grownIn(legacy).filter((name) => heroOf(name) !== null)
    expect(others).toEqual(eggs)
  })

  it("has nothing that can be bought but isn't there", () => {
    const legacy = createLegacy(1)
    for (let i = 0; i < 12; i += 1) {
      for (const name of names) {
        if (isOpen(legacy, name)) expect(isGrown(legacy, name)).toBe(true)
      }
      legacy.family.push({ ...createOldFamily().family[0], hero: "miller" })
    }
  })

  it("grows at the end of a branch, dark at first", () => {
    const legacy = { ...createOldFamily(), gold: 1e9 }
    const next = names.find((name) => beforeOf(name) === "whetstone")
    if (!next) throw new Error("Nothing comes after the whetstone")
    expect(isGrown(legacy, next)).toBe(false)
    buy(legacy, "whetstone")
    expect(isGrown(legacy, next)).toBe(true)
    expect(isOpen(legacy, next)).toBe(false)
    buy(legacy, "whetstone")
    expect(isOpen(legacy, next)).toBe(true)
  })

  it("never has more than one dark shape at the end of a branch", () => {
    const legacy = great()
    for (let i = 0; i < 400; i += 1) {
      const dark = grownIn(legacy).filter((name) => !isOpen(legacy, name))
      const branches = dark.map(branchOf)
      expect(new Set(branches).size).toBe(branches.length)
      const name = names[(i * 7) % names.length]
      buy(legacy, name)
    }
  })

  it("grows the great one of a hero once a ringer of its kind has gone", () => {
    for (const hero of heroNames) {
      const own = namesIn(hero).filter((name) => !upgrades[name].hatches)
      expect(own, hero).toHaveLength(1)
      const [great] = own
      const legacy = { ...createLegacy(1), gold: 1e9 }
      expect(isGrown(legacy, great)).toBe(false)
      const egg = beforeOf(great)
      if (egg) buy(legacy, egg)
      else legacy.family.push({ ...createOldFamily().family[0], hero })
      expect(isOpen(legacy, great), hero).toBe(true)
    }
  })

  it("can be had as a whole, and then still goes on", () => {
    const legacy = great()
    let hasBought = true
    while (hasBought) {
      hasBought = false
      for (const name of names) {
        if (isEndless(name)) continue
        while (buy(legacy, name)) hasBought = true
      }
    }
    for (const name of names) {
      expect(isOpen(legacy, name), name).toBe(true)
      if (isEndless(name)) expect(buy(legacy, name)).toBe(true)
      else expect(legacy.levels[name]).toBe(upgrades[name].levels)
    }
  })

  it("grows what has no last level only where all else is complete", () => {
    for (const name of names.filter(isEndless)) {
      const others = namesIn(branchOf(name)).filter((one) => one !== name)
      const legacy = great()
      for (const one of others) legacy.levels[one] = upgrades[one].levels
      expect(isOpen(legacy, name)).toBe(true)
      legacy.levels[others[0]] = upgrades[others[0]].levels - 1
      expect(isGrown(legacy, name)).toBe(false)
    }
  })

  it("asks for nothing that can't come to be", () => {
    for (const name of names) {
      const need = needOf(name)
      const before = beforeOf(name)
      if (need?.type === "before") {
        if (!before) throw new Error(`${name} has nothing before it`)
        expect(need.level).toBeLessThanOrEqual(upgrades[before].levels)
      }
      if (need?.type !== "lights") continue
      const place = upgrades[name].place
      const others = namesIn(branchOf(name)).filter(
        (one) => upgrades[one].place < place,
      )
      const most = others.reduce((sum, one) => sum + upgrades[one].levels, 0)
      expect(need.count).toBeLessThanOrEqual(most)
    }
  })
})

describe("the price", () => {
  const steps = (name: UpgradeName) =>
    Array.from({ length: Math.min(upgrades[name].levels, 8) }, (_, i) =>
      priceOf(name, i),
    )

  it("of one thing isn't changed by buying another", () => {
    const legacy = great()
    const before = names.map((name) => costOf(legacy, name))
    buy(legacy, "whetstone")
    names.forEach((name, i) => {
      if (name === "whetstone" || before[i] === null) return
      expect(costOf(legacy, name), name).toBe(before[i])
    })
  })

  it("is higher for each further step of the same thing", () => {
    for (const name of names) {
      const all = steps(name)
      all.slice(1).forEach((price, i) => {
        expect(price, name).toBeGreaterThan(all[i])
      })
    }
  })

  it("rises by more than the step itself says, the farther out it is", () => {
    for (const branch of Object.keys(PLUMES)) {
      const plain = namesIn(branch as HeroName).map(
        (name) => priceOf(name, 0) / upgrades[name].cost,
      )
      expect(plain[0], branch).toBeCloseTo(1)
      plain.slice(1).forEach((more, i) => {
        expect(more, branch).toBeGreaterThan(plain[i])
      })
    }
  })

  it("is known for each step before one begins with it", () => {
    const legacy = great()
    const told = steps("porridge")
    for (const price of told) {
      expect(costOf(legacy, "porridge")).toBe(price)
      buy(legacy, "porridge")
      buy(legacy, "whetstone")
    }
  })
})

describe("the great one that ends a plume", () => {
  it("opens with the first step of the one before it", () => {
    const last = names.filter(
      (name) => (upgrades[name] as Upgrade).needs?.type === "before",
    )
    expect(last.length).toBeGreaterThan(0)
    for (const name of last)
      expect(needOf(name), name).toEqual({ type: "before", level: 1 })
  })
})
