import type { Upgrade } from "./upgrade"

export const deepPurse: Upgrade = {
  name: "Deep Purse",
  blurb: "More gold falls out of everything.",
  brings: [
    "A seventh more gold.",
    "A seventh more gold again.",
    "A seventh more gold again.",
    "A seventh more gold again.",
    "A seventh more gold again.",
  ],
  feather: 9,
  levels: 5,
  cost: 90,
  growth: 2,
  change(stats, level) {
    stats.goldShare += 0.15 * level
  },
}
