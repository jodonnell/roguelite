import type { Find } from "./find"
import { heroMiddle, tell } from "./harm"

/** How it turns is in the knack of the war horse. */
export const carouselTicket: Find = {
  name: "A Ticket for the Carousel",
  line: "Good for one ride. It won't say how long.",
  does: "Walls turn your gallop round.",
  more: "Keep holding the same key to ride on and on.",
  theme: "thorns",
  hero: "warhorse",
  on: {
    knack(run, { what }) {
      if (what === "carousel") tell(run, "carouselTicket", heroMiddle(run), 110)
    },
  },
}
