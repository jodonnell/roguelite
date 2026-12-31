import type { Upgrade } from "./upgrade"

export const swallowRibbon: Upgrade = {
  name: "Swallow Ribbon",
  blurb: "First a dash. Then nothing can hurt it. Then a second one.",
  feather: 14,
  levels: 3,
  cost: 140,
  growth: 2.5,
  change(stats, level) {
    stats.dashes += level >= 3 ? 2 : 1
    stats.dashIsSafe = level >= 2
  },
}
