import { CELL } from "@/src/sim/grid"
import { layPiece } from "@/src/sim/gear/ground"
import { giveWards } from "@/src/sim/folk/boons"
import { tellFound } from "@/src/sim/secrets/low/low"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState, tell } from "./piece"

/** `fits` is how far from the candle one has to stand, and by how much one may miss. */
export const SOOT = { fits: 128, misses: 22, flame: 112 }
/** For so long the shadow has to fill the shape. */
export const FITS_STEPS = 45
/** Then it takes off what it wears, and throws it. */
export const THROWS_AFTER = 74
/** Where nothing is worn, the shadow itself comes along, and takes so many blows. */
const WARDS = 2

/** How large a shadow is on the wall, and how far from the candle, as one is so far. */
export const shadowAt = (away: number) => {
  const near = Math.max(24, Math.abs(away))
  return {
    size: 1 + SOOT.flame / near,
    aside: Math.sign(away || 1) * (near + SOOT.flame),
  }
}

/** Where the shape is, from the candle. */
export const SHAPE = shadowAt(SOOT.fits)

/**
 * A candle on the floor. The shape is at the side of `vx`, and `spin` is for how long
 * the shadow has filled it.
 */
export const sootShape: FurnitureKind = {
  step(piece, run) {
    const at = {
      x: piece.x + piece.vx * SHAPE.aside,
      y: piece.y - 200,
    }
    if (piece.state === "fits") {
      if (piece.steps !== THROWS_AFTER) return
      setState(piece, "gone")
      if (!layPiece(run, run.at, { x: at.x, y: piece.y })) giveWards(run, WARDS)
      tell(run, piece, "throws", at)
      tellFound(run, "soot", at)
      return
    }
    if (piece.state === "gone") return
    const { hero } = run
    const away = (hero.x - piece.x) * piece.vx
    const isThere =
      isPeaceful(run) &&
      hero.isGrounded &&
      hero.move === "free" &&
      Math.abs(hero.vx) < 0.5 &&
      Math.abs(hero.y - piece.y) < CELL / 4 &&
      Math.abs(away - SOOT.fits) < SOOT.misses
    piece.spin = isThere ? piece.spin + 1 : Math.max(0, piece.spin - 3)
    if (piece.spin < FITS_STEPS) return
    setState(piece, "fits")
    tell(run, piece, "fits", at)
  },
}
