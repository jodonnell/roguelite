import {
  countOf,
  type Item,
  type PieceName,
  pieceNames,
  pieceOf,
  setOf,
  SOME,
  WHOLE,
  type Worn,
} from "@/src/sim/gear"
import { PIECE_FALLS, putOn } from "@/src/sim/gear/ground"
import { MIGHT } from "@/src/sim/gear/tiers"
import {
  craft,
  craftable,
  finery,
  keep,
  keepsOf,
  wearOwn,
} from "@/src/sim/gear/wardrobe"
import type { Legacy } from "@/src/sim/legacy"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"

/*
 * How a bot chooses what it wears: as somebody does who likes a finer piece, and
 * likes a set better.
 */

const FOR_TWO = 2
const FOR_ALL = 4

const worthOf = (worn: Worn): number => {
  const items = Object.values(worn)
  const sets = new Set(items.map(({ piece }) => setOf(piece)))
  const forSets = [...sets].map((set) => {
    const count = countOf(worn, set)
    return count >= WHOLE ? FOR_ALL : count >= SOME ? FOR_TWO : 0.2 * count
  })
  return [...items.map(({ tier }) => MIGHT[tier]), ...forSets].reduce(
    (sum, one) => sum + one,
    0,
  )
}

/** Puts on what lies in a room that is won, if that is better. */
export const dressUp = (run: Run) => {
  const { gear, at } = run
  if (!isWon(run.rooms[at]) || run.freeze > 0 || run.hero.move !== "free")
    return
  for (const lying of gear.lying) {
    if (lying.room !== at || lying.age < PIECE_FALLS) continue
    const { slot } = pieceOf(lying.item.piece)
    const worn = { ...gear.worn, [slot]: lying.item }
    if (worthOf(worn) <= worthOf(gear.worn)) continue
    const old = gear.worn[slot]
    putOn(run, worn)
    if (old) lying.item = old
    else gear.lying = gear.lying.filter((other) => other !== lying)
  }
}

const bySlot = (items: readonly Item[]): Worn =>
  Object.fromEntries(items.map((item) => [pieceOf(item.piece).slot, item]))

/** Hangs on the pegs what goes together best. */
const hangUp = (legacy: Legacy) => {
  const { gear } = legacy
  gear.outfit = {}
  const itemOf = (piece: PieceName): Item => ({
    piece,
    tier: gear.has[piece] ?? 0,
  })
  for (let i = 0; i < gear.pegs; i += 1) {
    const worn = Object.values(gear.outfit).map(itemOf)
    const [next] = pieceNames
      .filter((name) => {
        const isFree = !gear.outfit[pieceOf(name).slot]
        return gear.has[name] !== undefined && isFree
      })
      .map((name) => ({
        name,
        worth: worthOf(bySlot([...worn, itemOf(name)])),
      }))
      .sort((a, b) => b.worth - a.worth)
    if (next) wearOwn(gear, next.name)
  }
}

/** Keeps the finest, and lets the workshop make what it can. */
export const comeHome = (legacy: Legacy, run: Run) => {
  const items = finery(run)
  const best = items
    .map(({ tier, piece }, i) => ({
      i,
      gain: tier - (legacy.gear.has[piece] ?? -1),
    }))
    .sort((a, b) => b.gain - a.gain)
    .slice(0, keepsOf(run))
  keep(
    legacy.gear,
    items,
    best.map(({ i }) => i),
  )
  hangUp(legacy)
}

/** Has the workshop make things while it can. Tells how many that were. */
export const visitWorkshop = (legacy: Legacy): number => {
  let made = 0
  for (;;) {
    const { outfit } = legacy.gear
    const all = craftable(legacy)
    const isWorn = (what: string) =>
      Object.values<string>(outfit).includes(what)
    const next = all.includes("peg") ? "peg" : (all.find(isWorn) ?? all[0])
    if (!next) break
    craft(legacy, next)
    made += 1
  }
  hangUp(legacy)
  return made
}
