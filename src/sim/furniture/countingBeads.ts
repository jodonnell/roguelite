import { smooth } from "@/src/sim/between"
import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { bowlOver } from "./fight"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** So many of them are on a rod, and move as one. */
export const BEADS = 3
export const BEADS_WIDTH = 3.3 * CELL
export const BEADS_HEIGHT = 1.5 * CELL
/** The tags at both ends stand up over them, to be struck by who is on top. */
export const TAGS = 0.8 * CELL
/** From the middle of the rod to where the beads rest at its ends. */
export const ROD_REACH = 7.5 * CELL
export const SLIDE_STEPS = 40
const DAMAGE = 36

/** `turn` is how far along the rod they are: 0 is at its left end. */
export const beadsAt = ({ homeX }: Piece, turn: number) =>
  homeX + (turn * 2 - 1) * ROD_REACH

const boxOfBeads = (piece: Piece): Box => {
  const x = beadsAt(piece, piece.turn)
  return {
    left: x - BEADS_WIDTH / 2,
    right: x + BEADS_WIDTH / 2,
    top: piece.homeY - BEADS_HEIGHT,
    bottom: piece.homeY,
  }
}

const boxes = (piece: Piece): Box[] => {
  const box = boxOfBeads(piece)
  return [{ ...box, top: box.top - TAGS }]
}

/**
 * Three beads on a rod of a very large counting frame. A blow sends them to its other
 * end, with whoever stands on them, and over whatever foe is on the way.
 */
export const countingBeads: FurnitureKind = {
  ledges(piece) {
    const { left, right, top } = boxOfBeads(piece)
    return [{ left, right, y: top }]
  },
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run, direction) {
    if (piece.state !== "") return
    const to = direction > 0 ? 1 : 0
    const at = { x: beadsAt(piece, piece.turn), y: piece.homeY }
    if (Math.round(piece.turn) === to) {
      tell(run, piece, "clicks", at)
      return
    }
    piece.met = []
    piece.spin = to
    setState(piece, "slides")
    tell(run, piece, "slides", at)
  },
  step(piece, run) {
    if (piece.state !== "slides") return
    const part = smooth(Math.min(1, piece.steps / SLIDE_STEPS))
    piece.turn = piece.spin === 1 ? part : 1 - part
    const way = piece.spin === 1 ? 1 : -1
    bowlOver(piece, run, boxOfBeads(piece), DAMAGE, () => way)
    if (part < 1) return
    setState(piece, "")
    tell(run, piece, "counts", {
      x: beadsAt(piece, piece.turn),
      y: piece.homeY,
    })
  },
}
