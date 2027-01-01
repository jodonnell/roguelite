import type { Direction } from "@/src/sim/body"
import { giveBoon } from "@/src/sim/folk/boons"
import { CELL } from "@/src/sim/grid"
import { spillCake } from "@/src/sim/loot"
import { answerHigh, highLoreOf, learnHigh } from "@/src/sim/secrets/high/lore"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How far it is from the pot to where water drips down, and how high that comes from. */
export const DRIP_ASIDE = 3 * CELL
export const SPOUT_HIGH = 276
export const DRIP_EVERY = 84
/** It is a tree then, and bears a pear for each ringer who gives it water. */
export const FULL_GROWN = 3
export const POT = { wide: 36, tall: 84 }
/** A blow shoves it on by this. */
const SHOVE = 66
const SPARE = CELL / 2
const SLIDES = 0.14
/** So near to the middle of the drip, the water falls into it. */
const UNDER = 40
/** It has to stand there for so long. */
const RESTS = 50
const ONE_BLOW = 16
/** It takes so long to grow, once in each castle. */
export const GROWS_FOR = 110
/** What it adds to the health, by how far it has grown now. */
const GIVES = [0, 0, 6, 12]
const NAMES_KEPT = 3

export const dripOf = ({ homeX, vx }: Pick<Piece, "homeX" | "vx">) =>
  homeX + vx * DRIP_ASIDE

const shove = (piece: Piece, run: Run, direction: Direction) => {
  if (piece.state === "slides" && piece.steps < ONE_BLOW) return
  if (!isPeaceful(run)) {
    tell(run, piece, "rattles")
    return
  }
  const ends = [
    piece.homeX - piece.vx * SPARE,
    dripOf(piece) + piece.vx * SPARE,
  ]
  setState(piece, "slides")
  // It goes on from where it is now.
  piece.spin = Math.max(
    Math.min(...ends),
    Math.min(Math.max(...ends), piece.x + direction * SHOVE),
  )
  tell(run, piece, "slides")
}

const bear = (piece: Piece, run: Run) => {
  piece.length = Math.min(FULL_GROWN, piece.length + 1)
  setState(piece, "grown")
  const at = { x: piece.x, y: piece.y - POT.tall - 40 * piece.length }
  const { waterers } = highLoreOf(run)
  learnHigh(run, {
    grown: piece.length,
    waterers: [...waterers, run.ringer.name].slice(-NAMES_KEPT),
  })
  answerHigh(run, piece, at)
  const plus = GIVES[piece.length]
  if (plus === 0) {
    spillCake(run, at.x, at.y)
    return
  }
  const value = giveBoon(run, { stat: "health", plus })
  run.events.push({ type: "cake", value, ...at })
}

/**
 * A pot whose plant is thirsty, and water that drips down beside it. `length` is how far
 * it has grown, `vx` to which side the water is, and `spin` where the pot is going to.
 */
export const thirstyPot: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: ({ state, x, y }) =>
    state === "drinks" || state === "grown"
      ? []
      : [boxAround({ x, y }, POT.wide, POT.tall)],
  struck: shove,
  step(piece, run) {
    if (piece.state === "slides") {
      piece.x += (piece.spin - piece.x) * SLIDES
      if (piece.steps < RESTS || !isPeaceful(run)) return
      const isUnder = Math.abs(piece.x - dripOf(piece)) < UNDER
      setState(piece, isUnder ? "drinks" : "")
      if (isUnder) tell(run, piece, "drinks")
    } else if (piece.state === "drinks" && piece.steps >= GROWS_FOR) {
      bear(piece, run)
    }
  },
}
