import { draw } from "@/src/sim/random"
import { type Item, type PieceName, pieceNames, pieceOf, setOf } from "./index"
import type { Gear, KnownPrints } from "./bag"
import { TIERS } from "./tiers"

/** How much likelier a piece is that goes with what the family has, or fills a gap. */
const OF_A_SET = 3
const FILLS_GAP = 2

const weightOf = (known: KnownPrints, name: PieceName): number => {
  const names = Object.keys(known) as PieceName[]
  const goesWith = names.some((other) => setOf(other) === setOf(name))
  const { slot } = pieceOf(name)
  const fills = names.every((other) => pieceOf(other).slot !== slot)
  return (goesWith ? OF_A_SET : 1) * (fills ? FILLS_GAP : 1)
}

/**
 * Draws a piece that this run has not had yet, in the tier of this part of the castle.
 * As long as there is one that is news to the family, it is one of those.
 */
export const drawItem = (gear: Gear, part: number): Item | null => {
  const known = gear.known ?? {}
  const tier = Math.min(TIERS.length - 1, part)
  const left = pieceNames.filter((name) => !gear.seen.includes(name))
  const fresh = left.filter((name) => (known[name] ?? -1) < tier)
  const from = fresh.length > 0 ? fresh : left
  const all = from.reduce((sum, name) => sum + weightOf(known, name), 0)
  if (all === 0) return null
  let at = draw(gear, all)
  const piece = from.find((name) => {
    at -= weightOf(known, name)
    return at < 0
  })
  if (!piece) return null
  gear.seen.push(piece)
  return { piece, tier }
}
