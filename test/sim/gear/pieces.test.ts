import { describe, expect, it } from "vitest"
import {
  countOf,
  type PieceName,
  pieceNames,
  pieceOf,
  setNames,
  setOf,
  sets,
  wear,
  type Worn,
} from "@/src/sim/gear"
import { MATERIALS } from "@/src/sim/gear/materials"
import { SLOTS } from "@/src/sim/gear/piece"
import { MIGHT, TIERS } from "@/src/sim/gear/tiers"
import { statsOf } from "@/test/sim/grown"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { Stats } from "@/src/sim/stats"

const heroNames = Object.keys(heroes) as HeroName[]
const top = TIERS.length - 1

const statsWith = (hero: HeroName, worn: Worn): Stats =>
  statsOf({ name: "Wren", hero, quirk: "storyteller" }, {}, null, worn)
const only = (piece: PieceName, tier: number): Worn => ({
  [pieceOf(piece).slot]: { piece, tier },
})
const all = (pieces: readonly PieceName[], tier = 0): Worn =>
  Object.assign({}, ...pieces.map((piece) => only(piece, tier)))

/** What is better if there is less of it. */
const LESS: readonly (keyof Stats)[] = ["windup", "recovery", "fireflyRest"]

describe("the pieces", () => {
  it("are many, and each set leaves one place on the body free", () => {
    expect(pieceNames.length).toBeGreaterThanOrEqual(24)
    for (const set of setNames) {
      const slots = Object.values(sets[set].pieces).map(({ slot }) => slot)
      expect(slots).toHaveLength(SLOTS.length - 1)
      expect(new Set(slots).size).toBe(slots.length)
    }
  })

  it("leave no place on the body without a choice", () => {
    for (const slot of SLOTS) {
      const here = pieceNames.filter((name) => pieceOf(name).slot === slot)
      expect(here.length).toBeGreaterThan(3)
    }
  })

  it("are made of something that can be had, and have words", () => {
    const names = pieceNames.map((name) => pieceOf(name).name)
    expect(new Set(names).size).toBe(names.length)
    for (const name of pieceNames) {
      const { blurb, made } = pieceOf(name)
      expect(blurb).not.toBe("")
      for (const one of made) expect(MATERIALS).toContain(one)
    }
  })

  it.each(pieceNames)("does something in each tier, and more: %s", (name) => {
    for (const hero of heroNames) {
      let last = statsWith(hero, {})
      for (const tier of TIERS.keys()) {
        const stats = statsWith(hero, only(name, tier))
        const keys = Object.keys(stats) as (keyof Stats)[]
        const changed = keys.filter((key) => stats[key] !== last[key])
        expect(changed.length).toBeGreaterThan(0)
        for (const key of changed) {
          const [now, before] = [Number(stats[key]), Number(last[key])]
          if (LESS.includes(key)) expect(now).toBeLessThan(before)
          else expect(now).toBeGreaterThan(before)
        }
        last = stats
      }
    }
  })

  it("leave a hero as it is where nothing is worn", () => {
    for (const hero of heroNames) {
      expect(statsWith(hero, {})).toEqual(heroes[hero].stats)
    }
  })

  it("never change how a swing goes, or how far it gets", () => {
    const keys = ["windup", "active", "recovery", "reach", "over"] as const
    for (const hero of heroNames) {
      for (const set of setNames) {
        const names = Object.keys(sets[set].pieces) as PieceName[]
        const stats = statsWith(hero, all(names, top))
        for (const key of keys) {
          expect(stats[key]).toBe(heroes[hero].stats[key])
        }
      }
    }
  })
})

describe("what is told of a set", () => {
  it.each(setNames)("is short: %s", (set) => {
    for (const words of [sets[set].two, sets[set].four]) {
      expect(words.split(" ").length).toBeLessThanOrEqual(8)
    }
  })
})

describe("the tiers", () => {
  it("are each stronger than the last", () => {
    expect([...MIGHT].sort((a, b) => a - b)).toEqual(MIGHT)
    expect(MIGHT).toHaveLength(TIERS.length)
  })
})

describe("a set", () => {
  it("counts its own pieces, and no others", () => {
    const [first, second] = setNames
    const namesOf = (set: (typeof setNames)[number]) =>
      pieceNames.filter((name) => setOf(name) === set)
    const worn = all([...namesOf(second), ...namesOf(first).slice(0, 2)])
    expect(countOf(worn, first)).toBe(2)
    expect(countOf({}, first)).toBe(0)
  })

  it("can change the stats of its own accord", () => {
    const worn = all(["lanternHat", "mothCoat"])
    const apart = { ...heroes.bellguard.stats }
    wear(apart, only("lanternHat", 0))
    wear(apart, only("mothCoat", 0))
    expect(statsWith("bellguard", worn).strays).toBeGreaterThan(apart.strays)
  })
})
