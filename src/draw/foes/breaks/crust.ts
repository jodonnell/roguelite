import type { Break } from "./break"
import { chunk } from "./scraps"

/** It was baked too long. */
export const crust: Break = {
  cut: [3, 2],
  body: "bursts",
  scraps: [{ glass: chunk, manner: "bursts", count: 12, size: 0.6 }],
}
