import type { Upgrade } from "./upgrade"

export const cloudBoots: Upgrade = {
  name: "Cloud Boots",
  blurb: "Jump once more in the air.",
  page: { x: 38, y: 72 },
  levels: 2,
  cost: 250,
  growth: 3.2,
  change(stats, level) {
    stats.airJumps += level
  },
}
