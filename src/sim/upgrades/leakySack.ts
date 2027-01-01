import type { Upgrade } from "./upgrade"

/** See `tricks/bought/leakySack.ts`. */
export const leakySack: Upgrade = {
  name: "The Leaky Sack",
  does: "Your full smash blows up flour around you.",
  joke: "There is a trail of it all the way home.",
  brings: [
    "One bang on each side. No hit stops your swing.",
    "Two on each side. Hits in a swing cost less.",
    "Three on each side. Hits in a swing cost half.",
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
