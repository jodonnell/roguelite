import type { Upgrade } from "./upgrade"

export const deepPurse: Upgrade = {
  name: "Deep Purse",
  blurb: "Find more gold everywhere.",
  page: { x: 86, y: 30 },
  levels: 5,
  cost: 90,
  growth: 2,
  change(stats, level) {
    stats.goldShare += 0.15 * level
  },
}
