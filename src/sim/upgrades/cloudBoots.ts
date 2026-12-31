import type { Upgrade } from "./upgrade"

export const cloudBoots: Upgrade = {
  name: "Cloud Boots",
  blurb: "Jump once more in the air.",
  feather: 13,
  levels: 2,
  cost: 90,
  growth: 3,
  change(stats, level) {
    stats.airJumps += level
  },
}
