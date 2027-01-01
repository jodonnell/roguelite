import type { Upgrade } from "./upgrade"

/** See `tricks/bought/leakySack.ts`. */
export const leakySack: Upgrade = {
  name: "The Leaky Sack",
  does: "Hold your smash to the full: flour explodes.",
  joke: "There is a trail of it all the way home.",
  brings: [
    "One explosion on each side. No hit stops your swing.",
    "Two on each side. Hits hurt less while you swing.",
    "Three on each side. Hits hurt half while you swing.",
  ],
  branch: "miller",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    // Whoever waits for the full smash gets to it.
    stats.steadiness = 0.1 + 0.15 * level
  },
}
