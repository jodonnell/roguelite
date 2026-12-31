import type { Break } from "./break"
import { drop, puddle } from "./scraps"

/** The pot breaks, and all that was in it is on the floor. */
export const ink: Break = {
  cut: [3, 2],
  most: 2,
  body: "clatters",
  scraps: [
    { glass: puddle, manner: "pools", count: 1, size: 1.15, colors: [0] },
    { glass: drop, manner: "drips", count: 9, size: 0.9, colors: [0, 2] },
  ],
}
