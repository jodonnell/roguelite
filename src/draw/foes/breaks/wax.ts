import type { Break } from "./break"
import { drop, puddle } from "./scraps"

/** It runs, and a puddle spreads where it stood. */
export const wax: Break = {
  body: "runs",
  scraps: [
    { glass: puddle, manner: "pools", count: 1, size: 1.1, colors: [1] },
    { glass: drop, manner: "drips", count: 8, size: 0.85, colors: [1] },
  ],
}
