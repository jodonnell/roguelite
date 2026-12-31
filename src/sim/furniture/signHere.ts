import { almanacFor } from "@/src/sim/almanac"
import { putBundle } from "@/src/sim/finds/offers"
import { CELL } from "@/src/sim/grid"
import { spillCake, spillGold } from "@/src/sim/loot"
import { answerHigh } from "@/src/sim/secrets/high/lore"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** How far the line to sign on goes to each side. */
export const SIGNED = 240
/** Where the pen has to go up, to each side of the middle. */
export const LOOP_ASIDE = 116
const LOOP_WITHIN = 46
/** So high it has to be there, and so low in between. */
export const LOOP_UP = 96
const LOW = 46
/** One begins and ends so near to its ends. */
const AT_END = 34
const BLOTS_FOR = 20
const GOLD = 30

/** What there is to it, in this order: a loop, down again, and another. */
const STROKES = [
  { at: -LOOP_ASIDE, isUp: true },
  { at: 0, isUp: false },
  { at: LOOP_ASIDE, isUp: true },
] as const

const blot = (piece: Piece, run: Parameters<typeof tell>[0], x: number) => {
  setState(piece, "blots")
  tell(run, piece, "blots", { x, y: piece.y - 170 })
}

/**
 * A delivery note, and a pen that goes where the hero goes. The signature is drawn in dots.
 * `vx` is the way in which it is being signed, and `length` how much of it is right.
 */
export const signHere: FurnitureKind = {
  step(piece, run) {
    const { hero } = run
    if (piece.state === "signed") return
    const along = hero.x - piece.x
    const up = piece.y - hero.y
    const isIn =
      isPeaceful(run) &&
      Math.abs(along) <= SIGNED &&
      up > -CELL / 2 &&
      up < 6 * CELL
    if (piece.state === "blots") {
      // One has to begin at an end again.
      const isAway = !isIn || Math.abs(along) > SIGNED - AT_END
      if (piece.steps >= BLOTS_FOR && isAway) setState(piece, "")
      return
    }
    if (piece.state === "") {
      const isAtEnd = Math.abs(along) > SIGNED - AT_END
      if (!isIn || !isAtEnd || !hero.isGrounded || up > LOW) return
      setState(piece, "writes")
      Object.assign(piece, { vx: along < 0 ? 1 : -1, length: 0 })
      tell(run, piece, "writes", { x: hero.x, y: piece.y - 170 })
      return
    }
    const way = along * piece.vx
    if (!isIn) {
      const isOut = way > 0 && piece.length === STROKES.length
      if (isOut && isPeaceful(run)) sign(piece, run)
      else if (way < 0 && piece.length === 0) setState(piece, "")
      else blot(piece, run, hero.x)
      return
    }
    const next = STROKES[piece.length]
    if (!next) {
      if (way > SIGNED - AT_END && up < LOW) sign(piece, run)
      return
    }
    const isThere = Math.abs(way - next.at) < LOOP_WITHIN
    if (isThere && (next.isUp ? up >= LOOP_UP : up <= LOW)) {
      piece.length += 1
      tell(run, piece, "loops", { x: hero.x, y: piece.y - 170 })
    } else if (way > next.at + LOOP_WITHIN) blot(piece, run, hero.x)
  },
}

const sign = (piece: Piece, run: Parameters<typeof tell>[0]) => {
  setState(piece, "signed")
  const at = { x: piece.x, y: piece.y - 300 }
  if (almanacFor(run.gone, run.part).has("custom", "finds"))
    putBundle(run, at.x, at.y)
  else {
    spillGold(run, GOLD, at.x, at.y)
    spillCake(run, at.x, at.y)
  }
  answerHigh(run, piece, at)
}
