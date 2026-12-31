import type { Find } from "./find"

/** What it does besides is in `offers.ts`: two cards may be taken, not one. */
export const greedyWishbone: Find = {
  name: "The Greedy Wishbone",
  line: "Why wish for one thing, it says, if you could wish for two?",
  does: "Take two cards from every bundle, beginning with this one. It costs a fifth of your health.",
  change(stats) {
    stats.health = Math.max(1, Math.round(stats.health * 0.8))
  },
}
