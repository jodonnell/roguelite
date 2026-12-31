import type { Stats } from "@/src/sim/stats"
import { type GearSet, type Piece, type Slot, SLOTS } from "./piece"
import { sets } from "./sets"
import { MIGHT } from "./tiers"

export { sets }

export type SetName = keyof typeof sets
export type PieceName = {
  [Name in SetName]: keyof (typeof sets)[Name]["pieces"]
}[SetName]

/** One piece, as it was found or made. */
export type Item = Readonly<{
  piece: PieceName
  tier: number
  /** It comes from the family's wardrobe, and goes back there. */
  isOwn?: boolean
}>

/** What an heir has on. */
export type Worn = Readonly<Partial<Record<Slot, Item>>>

export const setNames = Object.keys(sets) as SetName[]

const all = new Map(
  setNames.flatMap((set) =>
    Object.entries<Piece>(sets[set].pieces).map(
      ([name, piece]) => [name as PieceName, { set, piece }] as const,
    ),
  ),
)
export const pieceNames = [...all.keys()]

const entryOf = (name: PieceName) => {
  const entry = all.get(name)
  if (!entry) throw new Error(`There is no ${name}`)
  return entry
}
export const pieceOf = (name: PieceName): Piece => entryOf(name).piece
export const setOf = (name: PieceName): SetName => entryOf(name).set

/** How many pieces of a set somebody has on. */
export const countOf = (worn: Worn, set: SetName): number =>
  Object.values(worn).filter(({ piece }) => setOf(piece) === set).length

/** From so many pieces on, a set does something, and then something more. */
export const SOME = 2
export const WHOLE = 4

/** Changes the stats by all that is worn, always in the same order. */
export const wear = (stats: Stats, worn: Worn) => {
  for (const slot of SLOTS) {
    const item = worn[slot]
    if (item) pieceOf(item.piece).change(stats, MIGHT[item.tier])
  }
  for (const name of setNames) {
    const { change }: GearSet = sets[name]
    const count = countOf(worn, name)
    if (count >= SOME) change?.(stats, count)
  }
}
