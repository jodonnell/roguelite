import {
  countOf,
  type PieceName,
  pieceOf,
  setOf,
  SOME,
  WHOLE,
  type Worn,
} from "@/src/sim/gear"
import { MIGHT } from "@/src/sim/gear/tiers"
import {
  affordablePieces,
  buyPiece,
  offerOf,
  outfitOf,
} from "@/src/sim/gear/wardrobe"
import type { Legacy } from "@/src/sim/legacy"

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

/** How much better off a family is with this on. */
const gainOf = (legacy: Legacy, piece: PieceName, tier: number) => {
  const { slot } = pieceOf(piece)
  const worn = outfitOf(legacy.gear)
  return worthOf({ ...worn, [slot]: { piece, tier } }) - worthOf(worn)
}

/** Has made what helps the most, while there is gold for it. Tells how many that were. */
export const visitWardrobe = (legacy: Legacy): number => {
  let made = 0
  for (;;) {
    const [best] = affordablePieces(legacy)
      .map((name) => {
        const tier = offerOf(legacy, name)?.tier ?? 0
        return { name, gain: gainOf(legacy, name, tier) }
      })
      .filter(({ gain }) => gain > 0)
      .sort((a, b) => b.gain - a.gain)
    if (!best) return made
    buyPiece(legacy, best.name)
    made += 1
  }
}
