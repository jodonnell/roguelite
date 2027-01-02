import type { Break } from "./break"
import { chunk } from "./scraps"

/** It can't be broken, only sent off, and bounces to the last. */
export const rubber: Break = {
  scraps: [{ glass: chunk, manner: "springs", count: 5, size: 0.6 }],
}
