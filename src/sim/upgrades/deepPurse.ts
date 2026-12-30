import type { Upgrade } from "./upgrade"

export const deepPurse: Upgrade = {
  name: "Deep Purse",
  blurb: "Find more gold everywhere.",
  feather: 9,
  levels: 5,
  cost: 40,
  growth: 1.5,
  change(stats, level) {
    stats.goldShare += 0.15 * level
  },
}
