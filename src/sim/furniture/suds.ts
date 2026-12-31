import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** How far the sink goes to each side of its plug, and how high its suds stand. */
export const SINK_HALF = 10 * CELL
const LOW = 3 * CELL
const HIGH = 10.5 * CELL
/** Where the tap is, from the plug. */
export const TAP = { x: 11.2 * CELL, y: -6 * CELL } as const
const RISES_BY = 3.4
const SINKS_BY = 1.1
const STAYS_STEPS = 110

const topOf = ({ y }: Piece) => y - LOW

/**
 * Dishwater that is mostly foam. A blow at the tap lets it rise, with whoever is on
 * it, and then it sinks again slowly.
 */
export const suds: FurnitureKind = {
  ledges: (piece) => [
    {
      left: piece.x - SINK_HALF,
      right: piece.x + SINK_HALF,
      y: topOf(piece),
    },
  ],
  boxes: ({ homeX, homeY }) => [
    {
      left: homeX + TAP.x - 1.4 * CELL,
      right: homeX + TAP.x + 0.5 * CELL,
      top: homeY + TAP.y - 0.8 * CELL,
      bottom: homeY + TAP.y + 0.9 * CELL,
    },
  ],
  struck(piece, run) {
    if (piece.state === "rises") return
    setState(piece, "rises")
    const { homeX, homeY } = piece
    tell(run, piece, "pours", { x: homeX + TAP.x, y: homeY + TAP.y })
  },
  step(piece) {
    const { state, homeY } = piece
    if (state === "rises") {
      piece.y = Math.max(homeY - (HIGH - LOW), piece.y - RISES_BY)
      if (piece.y === homeY - (HIGH - LOW)) setState(piece, "stays")
    }
    if (state === "stays" && piece.steps > STAYS_STEPS) setState(piece, "sinks")
    if (state === "sinks") {
      piece.y = Math.min(homeY, piece.y + SINKS_BY)
      if (piece.y === homeY) setState(piece, "")
    }
  },
}
