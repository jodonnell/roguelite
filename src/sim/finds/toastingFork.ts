import type { Find } from "./find"
import { tell } from "./harm"

/** How far one hears and sees it, where it ends at a wall. */
const CRASH_REACH = 150

/** How they are held is in the knack of the war horse. */
export const toastingFork: Find = {
  name: "The Longest Toasting Fork",
  line: "Made for one slice. It has never met only one.",
  does: "Enemies you ride down stay on your lance.",
  more: "They burn there. Ram a wall to smash them.",
  theme: "fire",
  only: "warhorse",
  on: {
    knack(run, { what, x, y }) {
      if (what === "crash") tell(run, "toastingFork", { x, y }, CRASH_REACH)
    },
  },
}
