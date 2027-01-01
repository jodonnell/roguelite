import type { Shape } from "../glass/paintPart"

/* What the hats of foes have in common: they sit with their brim at 0, 0. */

export const brim = (color: string, wide = 27): Shape => ({
  points: [-wide, 3, -wide + 3, -4, wide - 3, -4, wide, 3, 0, 6],
  colors: [color],
  light: 1.1,
  outer: 4,
})
/** To be cut down the middle. */
export const half = (x: number) => (x < 0 ? 0 : 1)
