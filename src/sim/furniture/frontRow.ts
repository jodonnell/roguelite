import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { answerOddment } from "@/src/sim/secrets/recipe"
import { isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** So many different tricks make a show. */
export const TRICKS_ASKED = 4
const SEES = { aside: 6 * CELL, up: 5 * CELL }
/** Down is held for so long, and it is a bow. */
const BOW_STEPS = 18
const TOSSED = 3
const AT_THE_END = 18

/** The tricks, by number. */
const JUMP = 1
const SWING = 2
const PLUNGE = 3
const DASH = 4
const KNACK = 5
const BOW = 6

const sees = ({ x, y }: Piece, { hero }: Run) =>
  Math.abs(hero.x - x) < SEES.aside && Math.abs(hero.y - y) < SEES.up

/** Which trick the hero is at now, or 0. `turn` is how long down has been held. */
const trickOf = (piece: Piece, { hero }: Run): number => {
  const isDown =
    hero.held.down && hero.isGrounded && Math.abs(hero.vx) < 1 && !hero.thrown
  piece.turn = isDown && hero.move === "free" ? piece.turn + 1 : 0
  if (hero.move === "plunge") return PLUNGE
  if (hero.move === "dash") return DASH
  if (hero.move === "knack") return KNACK
  if (hero.move === "swing") return SWING
  if (hero.held.spell && hero.spellRest > 0) return KNACK
  if (piece.turn >= BOW_STEPS) return BOW
  return hero.isJumping ? JUMP : 0
}

/**
 * Somebody who has come to watch. `met` has the tricks that it has seen, and `spin` the
 * one that goes on now.
 */
export const frontRow: FurnitureKind = {
  step(piece, run) {
    if (piece.state === "cheers") return
    if (!isPeaceful(run) || !sees(piece, run)) {
      if (piece.state !== "") setState(piece, "")
      piece.spin = 0
      return
    }
    const trick = trickOf(piece, run)
    if (trick === piece.spin) return
    piece.spin = trick
    if (trick === 0) return
    if (piece.met.includes(trick)) {
      setState(piece, "yawns")
      tell(run, piece, "yawns")
      return
    }
    piece.met = [...piece.met, trick]
    const isShow = piece.met.length >= TRICKS_ASKED
    setState(piece, isShow ? "cheers" : "claps")
    tell(run, piece, piece.state)
    spillGold(run, isShow ? AT_THE_END : TOSSED, piece.x, piece.y - CELL)
    if (isShow) answerOddment(run, piece, { x: piece.x, y: piece.y - CELL })
  },
}
