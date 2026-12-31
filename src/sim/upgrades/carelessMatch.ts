import type { Upgrade } from "./upgrade"

export const carelessMatch: Upgrade = {
  name: "The Careless Match",
  does: "Your plunge sets the floor on fire.",
  joke: "It says that it was the other match.",
  brings: [
    "One flame on each side of you.",
    "Two flames on each side.",
    "Three on each side, and they burn everybody who comes.",
  ],
  branch: "plunge",
  place: 2,
  levels: 3,
  cost: 340,
  growth: 1.5,
  change(stats, level) {
    stats.flames = level
    if (level >= 3) stats.flamesLast = true
  },
}
