import type { Upgrade } from "./upgrade"

/** So much more of the purse gets home with each level. All of them make it half. */
const STEP = 0.05

/** It takes from the half of the lucky one: see `heaps.ts`. */
export const footedPurse: Upgrade = {
  name: "The Purse with Feet",
  does: "Fall, and more of your gold gets home.",
  joke: "It knows the way. It won't wait for you.",
  shows: "home",
  branch: "gold",
  place: 1,
  levels: 5,
  cost: 600,
  growth: 1.5,
  change(stats, level) {
    stats.homeShare += STEP * level
  },
}
