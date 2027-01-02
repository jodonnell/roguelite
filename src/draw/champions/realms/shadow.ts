import type { Graphics } from "pixi.js"
import { clamp } from "@/src/sim/between"
import { mix } from "../../between"

const DARK = "#07041a"
/** From this far up, a thing casts its faintest shadow. */
const HIGHEST = 620

/** What hangs in the air darkens the floor under it, and more so the nearer it comes. */
export const castShadow = (
  paint: Graphics,
  { x, width }: Readonly<{ x: number; width: number }>,
  floor: number,
  up: number,
) => {
  const near = 1 - clamp(up / HIGHEST, 0, 1)
  for (const [wide, alpha] of [
    [1.25, 0.35],
    [1, 0.55],
  ] as const) {
    const half = (width / 2) * wide * mix(0.75, 1, near)
    const color = { color: DARK, alpha: alpha * mix(0.7, 1, near) }
    paint.ellipse(x, floor, half, 11 * wide).fill(color)
  }
}
