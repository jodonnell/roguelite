import type { Break } from "./break"
import { ring } from "./scraps"

/** Metal doesn't break. Its plates come undone, and what is round rolls away. */
export const metal: Break = {
  cut: [2, 2],
  most: 2,
  isAlwaysSo: true,
  body: "clatters",
  scraps: [{ glass: ring, manner: "rolls", count: 4, size: 1 }],
}
