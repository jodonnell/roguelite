import type { Break } from "./break"
import { chunk } from "./scraps"

/** It goes to pieces where it stands. */
export const stone: Break = {
  cut: [3, 2],
  body: "topples",
  stands: 4,
  scraps: [{ glass: chunk, manner: "topples", count: 7, size: 0.85 }],
}
