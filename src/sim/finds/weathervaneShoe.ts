import { isOnAir } from "@/src/sim/heroes/knacks/tack/air"
import type { Find } from "./find"
import { tell } from "./harm"

/** How it stays up there is in the knack of the war horse. */
export const weathervaneShoe: Find = {
  name: "The Weathervane's Lost Shoe",
  line: "It blew off years ago. It hasn't come down since.",
  does: "Hold jump to gallop on air.",
  more: "Up there, all your hits are crits.",
  theme: "crits",
  only: "warhorse",
  step(run) {
    const { knack } = run.hero
    if (knack?.of === "warhorse" && isOnAir(knack)) run.finds.crit.isSure = true
  },
  on: {
    knack(run, { what, x, y }) {
      if (what === "onAir") tell(run, "weathervaneShoe", { x, y }, 80)
    },
  },
}
