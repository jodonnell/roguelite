import { seenOf } from "@/src/draw/gear/seen"
import { type PieceName, pieceNames, pieceOf, type Worn } from "@/src/sim/gear"
import { type Slot, SLOTS } from "@/src/sim/gear/piece"
import { TIERS } from "@/src/sim/gear/tiers"
import { upgrades } from "@/src/sim/upgrades"

const pieceFor = (slot: Slot) =>
  pieceNames.find((name) => pieceOf(name).slot === slot) as PieceName
const wearing = (tiers: Partial<Record<Slot, number>>): Worn =>
  Object.fromEntries(
    SLOTS.flatMap((slot) => {
      const tier = tiers[slot]
      return tier === undefined ? [] : [[slot, { piece: pieceFor(slot), tier }]]
    }),
  )
const best = TIERS.length - 1

test("only the finest two of what a hero has on are seen", () => {
  const worn = wearing({ body: 2, hand: 0, feet: 1, keepsake: 3 })
  expect([...seenOf(worn)].sort()).toEqual(["body", "keepsake"])
})

test("the head stays the hero's own, whatever is on it", () => {
  expect([...seenOf(wearing({ head: best, feet: 0 }))]).toEqual(["feet"])
})

test("what was bought counts by how much of it there is", () => {
  const worn = wearing({ body: 2, feet: 2 })
  const all = { deepPurse: upgrades.deepPurse.levels }
  expect(seenOf(worn, all).has("deepPurse")).toBe(true)
  expect(seenOf(worn, { deepPurse: 1 }).has("deepPurse")).toBe(false)
})
