import { castsOf, readySpell } from "@/src/sim/conjure"
import type { Find } from "./find"
import { heroMiddle, tell } from "./harm"
import { bringSpell } from "./spellbook"

export const greedyWishbone: Find = {
  name: "The Greedy Wishbone",
  line: "Why wish for one thing, it says, if you could wish for two?",
  does: "Every kill readies your spell.",
  theme: "spells",
  found: bringSpell,
  on: {
    foeFell(run, { rank }) {
      if (rank === "copy") return
      const before = castsOf(run)
      readySpell(run)
      if (castsOf(run) > before) {
        tell(run, "greedyWishbone", heroMiddle(run), 80)
      }
    },
  },
}
