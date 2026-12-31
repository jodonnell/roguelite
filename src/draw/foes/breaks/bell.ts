import type { Break } from "./break"
import { chunk, ring } from "./scraps"

/** A crack runs through it, it stands a moment longer, and falls open. */
export const bell: Break = {
  cut: [2, 1],
  isAlwaysSo: true,
  body: "rocks",
  stands: 12,
  scraps: [
    { glass: ring, manner: "rolls", count: 2, size: 0.9 },
    { glass: chunk, manner: "clatters", count: 4, size: 0.8 },
  ],
}
