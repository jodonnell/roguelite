import { boxAround, secretOf, solve } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

export const DRUM = { width: 128, height: 66 }
/** So many bounces wake it, if there is no landing in between. */
export const DRUM_BEATS = 3

/** A drum that is asleep. `length` is how many bounces it has heard in a row. */
export const sleepyDrum: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => [boxAround(piece, DRUM.width / 2, DRUM.height)],
  struck(piece, run) {
    if (piece.state === "awake") return
    const top = { x: piece.x, y: piece.y - DRUM.height }
    if (run.hero.move !== "plunge") {
      tell(run, piece, "grunts", top)
      return
    }
    piece.length += 1
    piece.hits = 0
    setState(piece, "beats")
    tell(run, piece, "beats", top)
    if (piece.length < DRUM_BEATS) return
    setState(piece, "awake")
    const laid = secretOf(run, piece)
    if (laid) solve(run, laid)
  },
  step(piece, run) {
    const isOver = piece.state === "beats" && run.hero.isGrounded
    if (!isOver) return
    piece.length = 0
    setState(piece, "")
    tell(run, piece, "yawns", { x: piece.x, y: piece.y - DRUM.height })
  },
}
