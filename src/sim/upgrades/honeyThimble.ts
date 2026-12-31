import type { Upgrade } from "./upgrade"

export const honeyThimble: Upgrade = {
  name: "Honey Thimble",
  blurb: "Each foe that falls gives back a little health.",
  brings: [
    "1 health for each foe.",
    "2 health for each foe.",
    "3 health for each foe.",
  ],
  feather: 8,
  levels: 3,
  cost: 170,
  growth: 2.6,
  change(stats, level) {
    stats.healthPerFoe = level
  },
}
