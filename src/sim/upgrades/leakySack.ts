import type { Upgrade } from "./upgrade"

/** See `tricks/bought/leakySack.ts`. */
export const leakySack: Upgrade = {
  name: "The Leaky Sack",
  does: "Your full smash blows up flour around you.",
  joke: "There is a trail of it all the way home.",
  brings: [
    "One bang on each side.",
    "Two bangs on each side, one after the other.",
    "Three on each side, all across the room.",
  ],
  branch: "miller",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
}
