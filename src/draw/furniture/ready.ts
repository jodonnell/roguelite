import type { Graphics } from "pixi.js"
import type { Box } from "@/src/sim/body"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Light } from "../glass/filter"

/*
 * What helps in a fight is told by the same signs, whatever it is: it has all of its
 * colors and a little light of its own when it is ready, it is dull when it isn't, and
 * red lies wherever it will hurt the hero.
 */

const RED = "#ff3b4e"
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

/** Red over all that it is about to hit, more and more. */
export const drawDanger = (
  danger: Graphics,
  { left, right, top, bottom }: Box,
  part: number,
  steps: number,
) => {
  const pulse = 0.5 + 0.5 * Math.sin(steps * 0.42)
  const alpha = 0.35 + part * 0.65
  danger
    .rect(left, top, right - left, bottom - top)
    .fill({ color: RED, alpha: (0.12 + pulse * 0.1) * alpha })
    .rect(left, bottom - 9, right - left, 9)
    .fill({ color: RED, alpha: (0.55 + pulse * 0.4) * alpha })
}

export const lightOf = (
  piece: Piece,
  x: number,
  y: number,
  isRed: boolean,
): readonly Light[] => {
  if (piece.state === "warns" && isRed) {
    return [{ x, y, reach: 420, color: [1, 0.2, 0.25], strength: 0.7 }]
  }
  const strength = piece.state === "spent" ? 0 : 0.75
  if (strength === 0) return []
  return [{ x, y, reach: 320, color: [1, 0.82, 0.45], strength }]
}
