import type { Find } from "./find"
import { tell } from "./harm"

/** How it gets there is in `heroes/knacks/arrive.ts`. */
export const otherEnd: Find = {
  name: "The Other End of the String",
  line: "Somebody has to be tied to it.",
  does: "You land behind whoever your loot hits.",
  more: "Your knives go deep there at once.",
  theme: "crits",
  hero: "magpie",
  on: {
    knack(run, { what, x, y }) {
      if (what === "arrived") tell(run, "otherEnd", { x, y }, 70)
    },
  },
  found({ hero: { knack } }) {
    if (knack?.of !== "magpie" || knack.collar.length > 0) return
    knack.collar.push({ trinket: "brass", thrown: 0 })
  },
}
