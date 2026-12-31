import type { Upgrade } from "./upgrade"

export const cloudBoots: Upgrade = {
  name: "Cloud Boots",
  blurb: "Jump once more in the air.",
  feather: 13,
  levels: 2,
  cost: 260,
  growth: 3.2,
  change(stats, level) {
    stats.airJumps += level
  },
}
