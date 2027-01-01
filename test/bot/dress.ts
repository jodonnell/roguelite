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
import type { Guild } from "@/src/sim/guild"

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

/** How much better off a guild is with this on. */
const gainOf = (guild: Guild, piece: PieceName, tier: number) => {
  const { slot } = pieceOf(piece)
  const worn = outfitOf(guild.gear)
  return worthOf({ ...worn, [slot]: { piece, tier } }) - worthOf(worn)
}

/** Has made what helps the most, while there is gold for it. Tells how many that were. */
export const visitWardrobe = (guild: Guild): number => {
  let made = 0
  for (;;) {
    const [best] = affordablePieces(guild)
      .map((name) => {
        const tier = offerOf(guild, name)?.tier ?? 0
        return { name, gain: gainOf(guild, name, tier) }
      })
      .filter(({ gain }) => gain > 0)
      .sort((a, b) => b.gain - a.gain)
    if (!best) return made
    buyPiece(guild, best.name)
    made += 1
  }
}
