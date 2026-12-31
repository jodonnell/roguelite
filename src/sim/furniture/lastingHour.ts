import { boxOf, overlaps } from "@/src/sim/body"
import { goBack } from "@/src/sim/hidden/goIn"
import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, setState, tell } from "./piece"

/** An hour that nobody counts is over sooner than others. */
const SECOND = 60
export const HOUR_STEPS = 13 * SECOND

/** The clock from behind. When its hour is over, so is the visit. */
export const lastingHour: FurnitureKind = {
  step(piece, run) {
    if (piece.state === "over") return
    if (piece.steps % SECOND === 0) tell(run, piece, "ticks")
    if (piece.steps < HOUR_STEPS) return
    setState(piece, "over")
    tell(run, piece, "over")
    goBack(run)
  },
}

/** What was falling when it began, and still is. It holds whoever stands on it. */
export const STILL = { width: 150 }
export const stillThing: FurnitureKind = {
  ledges: ({ x, y }) => [
    { left: x - STILL.width / 2, right: x + STILL.width / 2, y },
  ],
}

export const STILL_COIN = 22
export const STILL_COIN_WORTH = 2
/** A coin in the air that has forgotten to come down. */
export const stillCoin: FurnitureKind = {
  step(piece, run) {
    if (piece.state !== "") return
    const { x } = piece
    const y = piece.y - CELL / 2
    const box = {
      left: x - STILL_COIN,
      right: x + STILL_COIN,
      top: y - STILL_COIN,
      bottom: y + STILL_COIN,
    }
    if (!overlaps(box, boxOf(run.hero))) return
    setState(piece, "taken")
    run.gold += STILL_COIN_WORTH
    run.events.push({ type: "coin", x, y, value: STILL_COIN_WORTH })
  },
}
