import type { Upgrade } from "./upgrade"

export const honeyThimble: Upgrade = {
  name: "Honey Thimble",
  blurb: "Heal a little for every foe that falls.",
  page: { x: 86, y: 72 },
  levels: 3,
  cost: 170,
  growth: 1.8,
  change(stats, level) {
    stats.healthPerFoe = 1 + 2 * level
  },
}
