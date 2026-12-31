import { describe, expect, it } from "vitest"
import { type Item, type PieceName, pieceNames, setOf } from "@/src/sim/gear"
import {
  craft,
  craftable,
  FINEST_MADE,
  finery,
  goalOfGear,
  hasPegs,
  bringHome,
  keep,
  keepsOf,
  MOST_PEGS,
  orderFor,
  orderPeg,
  outfitOf,
  readinessOf,
  renownOf,
  type Wardrobe,
  wearOwn,
} from "@/src/sim/gear/wardrobe"
import { createLegacy, endRun, type Legacy } from "@/src/sim/legacy"
import { newRun } from "@/test/sim/play"
import { someOf } from "./dress"

const rich = (): Legacy => {
  const legacy = createLegacy(1)
  legacy.gold = 100_000
  legacy.gear.scraps = 1000
  return legacy
}
const item = (piece: PieceName, tier = 0): Item => ({ piece, tier })

/** Brings these to the family, which keeps those with these numbers. */
const bring = (
  gear: Wardrobe,
  brought: readonly Item[],
  kept: readonly number[],
) => {
  gear.brought = [...brought]
  keep(gear, kept)
}

describe("the end of a run", () => {
  it("leaves a choice of all that was found, but not of what is ours", () => {
    const run = newRun()
    run.gear.worn = {
      head: item("knockerCap", 1),
      hand: { ...item("clapperMitt"), isOwn: true },
    }
    run.gear.spoils = [item("jarOfDusk", 3)]
    expect(finery(run).map(({ piece }) => piece)).toEqual([
      "knockerCap",
      "jarOfDusk",
    ])
  })

  it("keeps one piece, or more of a run that was won", () => {
    const run = newRun()
    run.ending = "fallen"
    const lost = keepsOf(run)
    run.ending = "won"
    expect(lost).toBe(1)
    expect(keepsOf(run)).toBeGreaterThan(lost)
  })

  it("melts the rest into scraps", () => {
    const { gear } = createLegacy(1)
    bring(gear, [item("knockerCap", 1), item("jarOfDusk", 2)], [1])
    expect(gear.has).toEqual({ jarOfDusk: 2 })
    expect(gear.scraps).toBeGreaterThan(0)
  })

  it("gives more for a finer piece", () => {
    const left = [0, 1, 4].map((tier) => {
      const { gear } = createLegacy(1)
      bring(gear, [item("knockerCap", tier)], [])
      return gear.scraps
    })
    expect(left[1]).toBeGreaterThan(left[0])
    expect(left[2]).toBeGreaterThan(left[1])
  })

  it("never makes a piece worse that the family has", () => {
    const { gear } = createLegacy(1)
    bring(gear, [item("knockerCap", 2)], [0])
    bring(gear, [item("knockerCap", 1)], [0])
    expect(gear.has.knockerCap).toBe(2)
    expect(gear.scraps).toBeGreaterThan(0)
  })

  it("hands down what foes left, and tells of the sets that were seen", () => {
    const legacy = createLegacy(1)
    const run = newRun()
    run.gear.scraps = 3
    run.ending = "home"
    run.gear.lying = [
      { room: run.at, x: 0, y: 0, item: item("quoitCuff"), age: 9 },
    ]
    endRun(legacy, run)
    expect(legacy.gear.scraps).toBe(3)
    expect(legacy.gear.known).toEqual(["lastFair"])
  })

  it("waits until the family has chosen", () => {
    const { gear } = createLegacy(1)
    const run = newRun()
    run.gear.worn = { head: item("knockerCap", 1), hand: item("quoitCuff") }
    run.ending = "fallen"
    bringHome(gear, run)
    expect(gear.brought).toHaveLength(2)
    expect(gear.picks).toBe(1)
    expect(gear.has).toEqual({})
    keep(gear, [0])
    expect(gear.has).toEqual({ knockerCap: 1 })
    expect(gear.brought).toEqual([])
  })

  it("tells nothing of a piece in a room that nobody has seen", () => {
    const legacy = createLegacy(1)
    const run = newRun()
    const room = run.rooms.findIndex(({ isVisited }) => !isVisited)
    run.gear.lying = [{ room, x: 0, y: 0, item: item("quoitCuff"), age: 0 }]
    endRun(legacy, run)
    expect(legacy.gear.known).toEqual([])
  })
})

describe("what an heir sets out in", () => {
  it("is put on by itself while there is a peg for it", () => {
    const { gear } = createLegacy(1)
    bring(gear, [item("knockerCap", 1)], [0])
    expect(outfitOf(gear)).toEqual({
      head: { piece: "knockerCap", tier: 1, isOwn: true },
    })
  })

  it("is no more than there are pegs, and one of each kind", () => {
    const { gear } = rich()
    const all = Object.values(someOf("nightPorter", 4)).map(
      ({ piece }) => piece,
    )
    for (const name of [...all, "bellBonnet" as const]) gear.has[name] = 0
    const taken = all.map((name) => wearOwn(gear, name))
    expect(taken.filter(Boolean)).toHaveLength(gear.pegs)
    expect(Object.keys(outfitOf(gear))).toHaveLength(gear.pegs)
    // Another hat takes the place of the first one.
    expect(gear.outfit.head).toBe("knockerCap")
    expect(wearOwn(gear, "bellBonnet")).toBe(true)
    expect(gear.outfit.head).toBe("bellBonnet")
  })

  it("can be taken off, and nobody wears what isn't there", () => {
    const { gear } = createLegacy(1)
    bring(gear, [item("knockerCap")], [0])
    expect(wearOwn(gear, "knockerCap")).toBe(true)
    expect(outfitOf(gear)).toEqual({})
    expect(wearOwn(gear, "bellBonnet")).toBe(false)
  })

  it("is no matter of pegs to be made, until a set is whole", () => {
    const { gear, ...legacy } = rich()
    const [last, ...most] = Object.values(someOf("nightPorter", 4))
    for (const { piece } of [
      ...most,
      ...Object.values(someOf("lastFair", 3)),
    ]) {
      gear.has[piece] = 0
    }
    expect(hasPegs(gear)).toBe(false)
    expect(orderPeg(gear)).toBeNull()
    expect(craft({ ...legacy, gear }, "peg")).toBe(false)
    gear.has[last.piece] = 0
    expect(hasPegs(gear)).toBe(true)
    expect(craftable({ ...legacy, gear })).toContain("peg")
  })

  it("can be more with more pegs, up to one for each place", () => {
    const legacy = rich()
    for (const { piece } of Object.values(someOf("nightPorter", 4))) {
      legacy.gear.has[piece] = 0
    }
    const { pegs } = legacy.gear
    while (orderPeg(legacy.gear)) expect(craft(legacy, "peg")).toBe(true)
    expect(legacy.gear.pegs).toBeGreaterThan(pegs)
    expect(legacy.gear.pegs).toBe(MOST_PEGS)
  })
})

describe("the workshop", () => {
  it("makes what is missing of a set, once one of it was seen", () => {
    const legacy = rich()
    expect(orderFor(legacy.gear, "wrongKeys")).toBeNull()
    expect(craft(legacy, "wrongKeys")).toBe(false)
    legacy.gear.known = ["nightPorter"]
    const { gold } = legacy
    expect(craft(legacy, "wrongKeys")).toBe(true)
    expect(legacy.gear.has.wrongKeys).toBe(0)
    expect(legacy.gold).toBeLessThan(gold)
  })

  it("asks for less the first time", () => {
    const { gear, ...legacy } = rich()
    gear.known = ["nightPorter"]
    const first = orderFor(gear, "wrongKeys")
    craft({ ...legacy, gear }, "wrongKeys")
    const second = orderFor(gear, "knockerCap")
    expect(first?.gold).toBeLessThan(second?.gold ?? 0)
    expect(first?.scraps).toBeLessThan(second?.scraps ?? 0)
  })

  it("tells how much of what it takes is there", () => {
    const legacy = createLegacy(1)
    expect(readinessOf(legacy, "wrongKeys")).toBeNull()
    legacy.gear.known = ["nightPorter"]
    expect(readinessOf(legacy, "wrongKeys")).toBe(0)
    const { gold } = orderFor(legacy.gear, "wrongKeys") ?? { gold: 0 }
    legacy.gold = gold
    const half = readinessOf(legacy, "wrongKeys") ?? 0
    expect(half).toBeGreaterThan(0)
    expect(half).toBeLessThan(1)
    legacy.gear.scraps = 99
    expect(readinessOf(legacy, "wrongKeys")).toBe(1)
    expect(craftable(legacy)).toContain("wrongKeys")
  })

  it("makes a piece finer three times, and dearer each time", () => {
    const legacy = rich()
    legacy.gear.has.wrongKeys = 0
    const prices: number[] = []
    for (;;) {
      const order = orderFor(legacy.gear, "wrongKeys")
      if (!order) break
      prices.push(order.gold)
      expect(craft(legacy, "wrongKeys")).toBe(true)
    }
    expect(prices).toHaveLength(3)
    expect([...prices].sort((a, b) => a - b)).toEqual(prices)
    expect(legacy.gear.has.wrongKeys).toBe(FINEST_MADE)
  })

  it("takes nothing if there are too few scraps", () => {
    const legacy = rich()
    legacy.gear.has.wrongKeys = 0
    legacy.gear.scraps = 1
    const before = structuredClone(legacy)
    expect(craft(legacy, "wrongKeys")).toBe(false)
    expect(legacy).toEqual(before)
  })

  it("knows all that can be made now, and what is nearest", () => {
    const legacy = rich()
    legacy.gear.known = ["nightPorter"]
    const names = craftable(legacy)
    expect(names.length).toBeGreaterThan(1)
    for (const name of names) {
      if (name !== "peg") expect(setOf(name)).toBe("nightPorter")
    }
    const poor = createLegacy(1)
    expect(craftable(poor)).toEqual([])
    poor.gear.known = ["nightPorter"]
    poor.gear.has.wrongKeys = 0
    const goal = goalOfGear(poor)
    expect(goal && pieceNames.includes(goal.what as PieceName)).toBe(true)
    expect(goal?.short.length).toBeGreaterThan(0)
  })

  it("has a goal for a family that has nothing yet but one set in mind", () => {
    const legacy = createLegacy(1)
    legacy.gear.known = ["smallHours"]
    expect(goalOfGear(legacy)).not.toBeNull()
  })
})

describe("the renown of a family", () => {
  it("grows with what it has bought and the lords it has beaten", () => {
    const legacy = createLegacy(1)
    expect(renownOf(legacy)).toBe(0)
    legacy.levels = { porridge: 3 }
    const once = renownOf(legacy)
    legacy.bosses = 2
    expect(once).toBeGreaterThan(0)
    expect(renownOf(legacy)).toBeGreaterThan(once)
  })
})
