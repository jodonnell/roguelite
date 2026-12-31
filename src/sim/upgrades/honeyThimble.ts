import type { Upgrade } from "./upgrade"

export const honeyThimble: Upgrade = {
  name: "Honey Thimble",
  blurb: "Heal a little for every foe that falls.",
  feather: 8,
  levels: 3,
  cost: 170,
  growth: 2.6,
  change(stats, level) {
    stats.healthPerFoe = level
  },
}
