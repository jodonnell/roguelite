import type { Body } from "@/src/sim/body"
import { smooth as smoothOf } from "@/src/sim/smooth"

export const mix = (from: number, to: number, part: number) =>
  from + (to - from) * part

export const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

/** Begins and ends softly, and stays at 0 before and at 1 after that. */
export const smooth = (value: number) => smoothOf(clamp01(value))

/** Where a body is between its last two steps. */
export const placeOf = (
  { x, y, wasX, wasY }: Pick<Body, "x" | "y" | "wasX" | "wasY">,
  alpha: number,
) => ({ x: mix(wasX, x, alpha), y: mix(wasY, y, alpha) })
