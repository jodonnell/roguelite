import { sinOf } from "@/src/sim/angles"
import type { Box } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import { spillGold } from "@/src/sim/loot"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const BUBBLE = 44
const SWELL_STEPS = 60
/** They don't all come at once. */
const WAITS = [50, 170, 110, 230, 80] as const
const RISES_BY = 1.5
const MOST_STEPS = 330

const burst = (piece: Piece, run: Run) => {
  tell(run, piece, "pops", { x: piece.x, y: piece.y - BUBBLE })
  piece.x = piece.homeX
  piece.y = piece.homeY
  setState(piece, "")
}

const boxes = ({ state, x, y }: Piece): readonly Box[] =>
  state === "rises"
    ? [
        {
          left: x - BUBBLE,
          right: x + BUBBLE,
          top: y - 2 * BUBBLE,
          bottom: y,
        },
      ]
    : []

/** A bubble of soap that comes up again and again. A plunge bounces off it. */
export const bubble: FurnitureKind = {
  boxes,
  // Once it has had its coin, there is nothing more in it.
  asks: (piece) => (piece.spin === 0 ? boxes(piece) : []),
  struck(piece, run) {
    // `spin` tells whether it has had its coin.
    if (piece.spin === 0) spillGold(run, 1, piece.x, piece.y - BUBBLE)
    piece.spin = 1
    burst(piece, run)
  },
  step(piece, run) {
    if (piece.state === "") {
      const wait = WAITS[piece.id % WAITS.length]
      if (piece.steps > wait) setState(piece, "swells")
    } else if (piece.state === "swells") {
      if (piece.steps > SWELL_STEPS) setState(piece, "rises")
    } else {
      piece.y -= RISES_BY
      piece.x = piece.homeX + sinOf(piece.steps / 40) * 34
      if (piece.steps > MOST_STEPS) burst(piece, run)
    }
  },
}
