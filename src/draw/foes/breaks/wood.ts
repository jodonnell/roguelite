import type { Break } from "./break"
import { splint } from "./scraps"

/** It splits along the grain. */
export const wood: Break = {
  cut: [3, 1],
  scraps: [{ glass: splint, manner: "clatters", count: 9, size: 0.85 }],
}
