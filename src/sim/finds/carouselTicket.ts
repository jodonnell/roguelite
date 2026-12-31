import type { Find } from "./find"
import { heroMiddle, tell } from "./harm"

/** How it turns is in the knack of the war horse. */
export const carouselTicket: Find = {
  name: "A Ticket for the Carousel",
  line: "Good for one ride. It never says when one gets off.",
  does: "Walls turn your gallop round.",
  more: "Keep holding the same key to ride on and on.",
  theme: "thorns",
  only: "warhorse",
  on: {
    knack(run, { what }) {
      if (what === "carousel") tell(run, "carouselTicket", heroMiddle(run), 110)
    },
  },
}
