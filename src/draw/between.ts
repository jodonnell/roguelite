import type { Body } from "@/src/sim/body"

export const mix = (from: number, to: number, part: number) =>
  from + (to - from) * part

/** Where a body is between its last two steps. */
export const placeOf = (
  { x, y, wasX, wasY }: Pick<Body, "x" | "y" | "wasX" | "wasY">,
  alpha: number,
) => ({ x: mix(wasX, x, alpha), y: mix(wasY, y, alpha) })
