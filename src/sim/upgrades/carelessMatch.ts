import type { Upgrade } from "./upgrade"

export const carelessMatch: Upgrade = {
  name: "The Careless Match",
  blurb: "Where a plunge lands, the floor catches light, and burns foes.",
  brings: [
    "One flame on each side.",
    "Two flames on each side.",
    "Three on each side, and they burn one foe after the other.",
  ],
  feather: 25,
  levels: 3,
  cost: 220,
  growth: 2.3,
  needs: { type: "lit", upgrade: "heavyHeels", level: 1 },
  change(stats, level) {
    stats.flames = level
    if (level >= 3) stats.flamesLast = true
  },
}
