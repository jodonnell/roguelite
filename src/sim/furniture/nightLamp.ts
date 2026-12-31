import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const LAMP_WIDTH = 1.3 * CELL
export const LAMP_HEIGHT = 1.8 * CELL

/** Lights one lamp of the room, and puts out the others. */
export const lightLamp = (run: Run, lamp: Piece) => {
  if (lamp.state === "lit") return
  for (const other of run.rooms[run.at].pieces) {
    if (other.kind === "nightLamp" && other !== lamp) setState(other, "")
  }
  setState(lamp, "lit")
  tell(run, lamp, "lights")
}

const boxes = ({ x, y }: Piece): readonly Box[] => [
  {
    left: x - LAMP_WIDTH / 2,
    right: x + LAMP_WIDTH / 2,
    top: y - LAMP_HEIGHT,
    bottom: y,
  },
]

/** A lamplighter's lamp. A blow lights it, and puts out the others. */
export const nightLamp: FurnitureKind = {
  boxes,
  asks: (piece) => (piece.state !== "lit" ? boxes(piece) : []),
  struck: (piece, run) => lightLamp(run, piece),
}
