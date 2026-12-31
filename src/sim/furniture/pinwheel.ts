import { boxOf, overlaps } from "@/src/sim/body"
import { boxAround, partsOf, secretOf, solve } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, KEEPS_QUIET, type Piece, tell } from "./piece"

export const PINWHEEL = { reach: 46, high: 124 }
/** For so many steps it goes on by itself. All have to turn at the same time. */
const PINWHEEL_STEPS = 240
const FASTEST = 0.42

const boxOfWheel = ({ x, y }: Piece) =>
  boxAround(
    { x, y: y - PINWHEEL.high + PINWHEEL.reach },
    PINWHEEL.reach,
    2 * PINWHEEL.reach,
  )

const blow = (piece: Piece, run: Run) => {
  if (piece.spin < FASTEST / 2) {
    tell(run, piece, "whirs", { x: piece.x, y: piece.y - PINWHEEL.high })
  }
  piece.spin = FASTEST
}

/** Some paper on a stick. The wind of a dash turns it, and so does any blow. */
export const pinwheel: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => [boxOfWheel(piece)],
  struck: blow,
  step(piece, run) {
    const { hero } = run
    if (hero.move === "dash" && overlaps(boxOf(hero), boxOfWheel(piece))) {
      blow(piece, run)
    }
    piece.turn += piece.spin
    const laid = secretOf(run, piece)
    if (!laid || laid.isSolved) return
    piece.spin = Math.max(0, piece.spin - FASTEST / PINWHEEL_STEPS)
    if (partsOf(run, laid).every(({ spin }) => spin > 0)) solve(run, laid)
  },
}
