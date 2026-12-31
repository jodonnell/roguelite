import type { Break } from "./break"
import { ring } from "./scraps"

/** Metal doesn't break. It comes undone, and what is round rolls away. */
export const metal: Break = {
  scraps: [{ glass: ring, manner: "rolls", count: 5, size: 1 }],
}
