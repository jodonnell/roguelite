import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, setState, tell } from "./piece"

export const LAMP_WIDTH = 1.3 * CELL
export const LAMP_HEIGHT = 1.8 * CELL

/** A lamplighter's lamp. A blow lights it, and puts out the others. */
export const nightLamp: FurnitureKind = {
  boxes: ({ x, y }) => [
    {
      left: x - LAMP_WIDTH / 2,
      right: x + LAMP_WIDTH / 2,
      top: y - LAMP_HEIGHT,
      bottom: y,
    },
  ],
  struck(piece, run) {
    if (piece.state === "lit") return
    for (const other of run.rooms[run.at].pieces) {
      if (other.kind === "nightLamp" && other !== piece) setState(other, "")
    }
    setState(piece, "lit")
    tell(run, piece, "lights")
  },
}
