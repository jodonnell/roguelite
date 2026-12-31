import { draw } from "@/src/sim/random"
import {
  countOf,
  type Item,
  type PieceName,
  pieceNames,
  pieceOf,
  setOf,
  SOME,
} from "./index"
import type { Gear } from "./bag"
import { TIERS } from "./tiers"

/** How many screens from the start make up for one tier. */
const SCREENS_A_TIER = 8
/** The last bit is luck, in steps as small as this. */
const LUCK_STEPS = 100
/** What the Last Fair adds to that. */
const FAIR_LUCK = 0.5
/** How much likelier a piece is that goes with what is worn, or fills a gap. */
const OF_A_SET = 3
const FILLS_GAP = 2

/**
 * How good a piece is that comes from so many screens away. `better` is for a place
 * or a foe that has better ones.
 */
const drawTier = (gear: Gear, away: number, better: number): number => {
  const luck = countOf(gear.worn, "lastFair") >= SOME ? FAIR_LUCK : 0
  const chance = draw(gear, LUCK_STEPS) / LUCK_STEPS
  const tier = away / SCREENS_A_TIER + gear.renown + better + luck + chance
  return Math.min(TIERS.length - 1, Math.floor(tier))
}

const weightOf = ({ worn }: Gear, name: PieceName): number => {
  const goesWith = countOf(worn, setOf(name)) > 0
  const fills = !worn[pieceOf(name).slot]
  return (goesWith ? OF_A_SET : 1) * (fills ? FILLS_GAP : 1)
}

/**
 * Draws a piece that this castle has not had yet. It goes with what is worn more
 * often than not, or nobody would ever have a whole set.
 */
export const drawItem = (
  gear: Gear,
  { away, better = 0 }: Readonly<{ away: number; better?: number }>,
): Item | null => {
  const left = pieceNames.filter((name) => !gear.seen.includes(name))
  const tier = drawTier(gear, away, better)
  const all = left.reduce((sum, name) => sum + weightOf(gear, name), 0)
  if (all === 0) return null
  let at = draw(gear, all)
  const piece = left.find((name) => {
    at -= weightOf(gear, name)
    return at < 0
  })
  if (!piece) return null
  gear.seen.push(piece)
  return { piece, tier }
}
