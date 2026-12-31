import type { Find } from "./find"
import { tell } from "./harm"

/*
 * Whom the bees let go of hangs there. The knack itself does it: `bees/hang.ts`.
 */
export const barelyUsedChandelier: Find = {
  name: "Barely Used Chandelier",
  line: "Four owners, and a firm grip on every one of them.",
  does: "Lifted enemies stay hanging. Press again: they drop.",
  more: "Shots stop at them, and your bees come home.",
  theme: "crits",
  hero: "beekeeper",
  on: {
    knack(run, { what, x, y }) {
      if (what === "hung") tell(run, "barelyUsedChandelier", { x, y }, 110)
    },
  },
}
