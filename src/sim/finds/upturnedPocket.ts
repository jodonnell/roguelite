import type { TrinketName } from "@/src/sim/trinkets"
import type { Find } from "./find"
import { heroMiddle, tell } from "./harm"

/** What was in it already: a bell to daze them, and something that comes back. */
const LINING: readonly TrinketName[] = ["brass", "bell", "brass"]

/** The throw itself is in the magpie's knack. */
export const upturnedPocket: Find = {
  name: "The Upturned Pocket",
  line: "Everything must go. It says so on the lining.",
  does: "You throw all of your loot at once.",
  more: "Three pieces are in it already.",
  theme: "helpers",
  hero: "magpie",
  on: {
    knack(run, { what }) {
      if (what === "threw" || what === "threw back")
        tell(run, "upturnedPocket", heroMiddle(run), 39)
    },
  },
  found({ hero: { knack } }) {
    if (knack?.of !== "magpie") return
    const { length } = knack.collar
    for (const trinket of LINING.slice(length)) {
      knack.collar.push({ trinket, thrown: 0 })
    }
  },
}
