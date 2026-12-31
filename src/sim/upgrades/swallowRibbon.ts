import type { Upgrade } from "./upgrade"

export const swallowRibbon: Upgrade = {
  name: "Swallow Ribbon",
  blurb: "Nothing can hurt it in a dash. Then it gets a second one.",
  feather: 14,
  levels: 2,
  cost: 240,
  growth: 2.5,
  change(stats, level) {
    stats.dashIsSafe = true
    if (level >= 2) stats.dashes += 1
  },
}
