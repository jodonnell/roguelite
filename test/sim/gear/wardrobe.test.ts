import { describe, expect, it } from "vitest"
import { type Item, type PieceName, pieceNames } from "@/src/sim/gear"
import {
  affordablePieces,
  bringHome,
  buyPiece,
  hasWardrobe,
  offerOf,
  outfitOf,
  PRICES,
  wearOwn,
} from "@/src/sim/gear/wardrobe"
import { TIERS } from "@/src/sim/gear/tiers"
import { createGuild, endRun, type Guild } from "@/src/sim/guild"
import type { Run } from "@/src/sim/state"
import { upgrades } from "@/src/sim/upgrades"
import { newRun } from "@/test/sim/play"

const withPrints = (prints: Guild["gear"]["prints"], gold = 100_000): Guild => {
  const guild = createGuild(1)
  guild.gear.prints = prints
  guild.gold = gold
  return guild
}
const item = (piece: PieceName, tier = 0): Item => ({ piece, tier })

describe("a blueprint that a ringer carries", () => {
  const ended = (ending: Run["ending"]) => {
    const guild = createGuild(1)
    const run = newRun()
    run.gear.prints = [item("knockerCap"), item("jarOfDusk", 1)]
    run.ending = ending
    endRun(guild, run)
    return guild
  }

  it("is the guild's once it is home, or the castle is won", () => {
    for (const ending of ["home", "won"] as const) {
      const { gear } = ended(ending)
      expect(gear.prints).toEqual({ knockerCap: [0], jarOfDusk: [1] })
      expect(hasWardrobe(gear)).toBe(true)
      // It is only a drawing until it is paid for.
      expect(gear.has).toEqual({})
    }
  })

  it("is lost with who falls", () => {
    const { gear } = ended("fallen")
    expect(gear.prints).toEqual({})
    expect(hasWardrobe(gear)).toBe(false)
  })

  it("is there once, however often it comes home", () => {
    const { gear } = withPrints({ knockerCap: [1] })
    bringHome(gear, [item("knockerCap", 0), item("knockerCap", 1)])
    expect(gear.prints).toEqual({ knockerCap: [0, 1] })
  })
})

describe("having one made", () => {
  it("takes gold alone, and is for good", () => {
    const guild = withPrints({ knockerCap: [0] }, PRICES[0])
    expect(offerOf(guild, "knockerCap")).toEqual({ tier: 0, gold: PRICES[0] })
    expect(buyPiece(guild, "knockerCap")).toBe(true)
    expect(guild.gold).toBe(0)
    expect(guild.gear.has).toEqual({ knockerCap: 0 })
    expect(offerOf(guild, "knockerCap")).toBeNull()
    endRun(guild, Object.assign(newRun(), { ending: "fallen" }))
    expect(guild.gear.has).toEqual({ knockerCap: 0 })
  })

  it("puts it on", () => {
    const guild = withPrints({ knockerCap: [0], bellBonnet: [1] })
    buyPiece(guild, "knockerCap")
    expect(outfitOf(guild.gear)).toEqual({ head: item("knockerCap") })
    buyPiece(guild, "bellBonnet")
    expect(outfitOf(guild.gear)).toEqual({ head: item("bellBonnet", 1) })
  })

  it("can't be done without the blueprint, or without the gold", () => {
    const guild = withPrints({ knockerCap: [0] }, PRICES[0] - 1)
    expect(buyPiece(guild, "knockerCap")).toBe(false)
    expect(buyPiece(guild, "bellBonnet")).toBe(false)
    expect(offerOf(guild, "bellBonnet")).toBeNull()
    expect(guild.gold).toBe(PRICES[0] - 1)
    expect(affordablePieces(guild)).toEqual([])
  })

  it("offers the finest that the gold is enough for, or else the cheapest", () => {
    const prints = { knockerCap: [0, 1, 2] }
    const offers = [0, PRICES[1], PRICES[2]].map(
      (gold) => offerOf(withPrints(prints, gold), "knockerCap")?.tier,
    )
    expect(offers).toEqual([0, 1, 2])
  })

  it("never offers what is no finer than the one that there is", () => {
    const guild = withPrints({ knockerCap: [0, 2] })
    buyPiece(guild, "knockerCap")
    expect(guild.gear.has.knockerCap).toBe(2)
    expect(offerOf(guild, "knockerCap")).toBeNull()
  })

  it("costs a little more than the first feathers, and more with each tier", () => {
    expect(PRICES).toHaveLength(TIERS.length)
    const costs = Object.values(upgrades).map(({ cost }) => cost)
    expect(PRICES[0]).toBeGreaterThan(Math.min(...costs))
    for (const [i, price] of PRICES.slice(1).entries()) {
      expect(price).toBeGreaterThan(PRICES[i])
    }
  })
})

describe("what the next ringer sets out in", () => {
  it("is one piece for each place, all five from the start", () => {
    const guild = withPrints(
      Object.fromEntries(pieceNames.map((name) => [name, [0]])),
    )
    for (const name of pieceNames) buyPiece(guild, name)
    expect(Object.keys(outfitOf(guild.gear))).toHaveLength(5)
  })

  it("is put on and taken off at will", () => {
    const { gear } = withPrints({})
    gear.has = { knockerCap: 1 }
    expect(wearOwn(gear, "knockerCap")).toBe(true)
    expect(outfitOf(gear)).toEqual({ head: item("knockerCap", 1) })
    expect(wearOwn(gear, "knockerCap")).toBe(true)
    expect(outfitOf(gear)).toEqual({})
    expect(wearOwn(gear, "bellBonnet")).toBe(false)
  })
})
