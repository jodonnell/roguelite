import type { Upgrade } from "./upgrade"

export const carelessMatch: Upgrade = {
  name: "The Careless Match",
  blurb: "Where a plunge lands, the floor catches light, and burns foes.",
  brings: [
    "One flame on each side.",
    "Two flames on each side.",
    "Three on each side, and they burn one foe after the other.",
  ],
  branch: "plunge",
  place: 3,
  levels: 3,
  cost: 440,
  growth: 1.52,
  change(stats, level) {
    stats.flames = level
    if (level >= 3) stats.flamesLast = true
  },
}
