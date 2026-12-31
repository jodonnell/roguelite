import { isWon } from "@/src/sim/room"
import { boxOfWay, fillWay, WAY_ROWS } from "./plug"
import { type FurnitureKind, setState, tell } from "./piece"

/** He takes his time over it, so that one sees why it opens. */
export const WAKES_STEPS = 50

/** A door with the face of a doorman, who sleeps through any fight, and wakes in the quiet after it. */
export const doorman: FurnitureKind = {
  boxes: (piece) =>
    piece.state === "sleeps" ? [boxOfWay(piece, WAY_ROWS)] : [],
  struck: (piece, run) => tell(run, piece, "grumbles"),
  step(piece, run) {
    switch (piece.state) {
      case "":
        fillWay(piece, run, WAY_ROWS)
        setState(piece, "sleeps")
        break
      case "sleeps":
        if (!isWon(run.rooms[run.at])) break
        setState(piece, "wakes")
        tell(run, piece, "wakes")
        break
      case "wakes":
        if (piece.steps < WAKES_STEPS) break
        fillWay(piece, run, 0)
        setState(piece, "open")
        tell(run, piece, "opens")
        break
    }
  },
}
