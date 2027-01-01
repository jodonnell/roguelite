import { layPiece } from "@/src/sim/gear/ground"
import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { answerHigh } from "@/src/sim/secrets/high/lore"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState, tell } from "./piece"

/** How large the window is to each side of its middle, and how high that is. */
export const DORMER = { wide: 126, tall: 78, high: 214 }
/** It looks over as long as the hero is so near. */
const LOOKS_WITHIN = 5.5 * CELL
/** So far off its hat hangs, and so high, as the hero walks and jumps. */
export const HAT_FAR = 3.5 * CELL
const HAT_WITHIN = 44
const HAT_UP = 100
/** It hits the hat if one jumps up there, and not by being in the air on the way past. */
const UPRIGHT = 2
/** So high somebody is off the ground there. */
const HOPS = 20
const GOLD = 30

/**
 * Somebody on a roof far away, who does all that the hero does, as in a mirror. `vx` is to
 * which side the hat hangs over there, `turn` where that one is now, `spin` how high, and
 * `vy` where the hero stood last.
 */
export const farRoof: FurnitureKind = {
  step(piece, run) {
    if (piece.state === "hatted") return
    const { hero } = run
    const away = hero.x - piece.x
    const isSeen =
      isPeaceful(run) &&
      Math.abs(away) < LOOKS_WITHIN &&
      Math.abs(hero.y - piece.y) < 5 * CELL
    if (!isSeen) {
      if (piece.state !== "") setState(piece, "")
      piece.spin = 0
      return
    }
    if (piece.state === "") {
      piece.vy = hero.y
      setState(piece, "copies")
      tell(run, piece, "waves", { x: piece.x, y: piece.y - DORMER.high })
    }
    // It runs there first, wherever it was.
    const goal = away ? -away : 0
    piece.turn += Math.max(-22, Math.min(22, goal - piece.turn))
    if (hero.isGrounded) piece.vy = hero.y
    const up = Math.max(0, piece.vy - hero.y)
    if (up > HOPS && piece.spin <= HOPS)
      tell(run, piece, "hops", { x: piece.x, y: piece.y - DORMER.high })
    piece.spin = up
    const isAtHat = Math.abs(piece.turn - piece.vx * HAT_FAR) < HAT_WITHIN
    if (!isAtHat || up < HAT_UP || Math.abs(hero.vx) > UPRIGHT) return
    setState(piece, "hatted")
    // In return it throws over the one that it had been wearing at home.
    const at = { x: piece.x, y: piece.y - DORMER.high }
    if (!layPiece(run, run.at, piece)) spillGold(run, GOLD, at.x, at.y)
    answerHigh(run, piece, at)
  },
}
