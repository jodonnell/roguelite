import type { Upgrade } from "./upgrade"

export const cloudBoots: Upgrade = {
  name: "Cloud Boots",
  blurb: "Jump in the air, from nothing at all.",
  brings: [
    "One jump in the air.",
    "Another jump in the air, and each of them kicks what is below.",
  ],
  branch: "plunge",
  place: 0,
  levels: 2,
  cost: 260,
  growth: 3.2,
  change(stats, level) {
    stats.airJumps += level
    if (level >= 2) stats.airKick = 0.8
  },
}
