import type { Piece } from "@/src/sim/furniture/piece"
import type { Light } from "../glass/filter"

/*
 * What helps in a fight is told by the same signs, whatever it is: it has all of its
 * colors and a little light of its own when it is ready, it is dull when it isn't, and
 * it tells by itself, with its shadow or its dust, where it will hurt the hero.
 */

const DULL = 0x7a7698
const HOP_STEPS = 16

/** The tint of what is spent. */
export const dullOf = ({ state }: Piece): number =>
  state === "spent" ? DULL : 0xffffff

/** How much larger it is just now, as it hops when it is ready again. */
export const createHop = () => {
  let left = 0
  let was = ""
  return {
    step(state: string) {
      left = Math.max(0, left - 1)
      if (was === "spent" && state === "") left = HOP_STEPS
      was = state
    },
    /** From 0 up to 1 and back. */
    at: () => Math.sin((left / HOP_STEPS) * Math.PI),
  }
}

export const lightOf = (
  piece: Piece,
  x: number,
  y: number,
  warns: boolean,
): readonly Light[] => {
  if (piece.state === "warns" && warns) {
    return [{ x, y, reach: 420, color: [1, 0.72, 0.4], strength: 0.7 }]
  }
  const strength = piece.state === "spent" ? 0 : 0.75
  if (strength === 0) return []
  return [{ x, y, reach: 320, color: [1, 0.82, 0.45], strength }]
}
