import type { Upgrade } from "./upgrade"

export const cloudBoots: Upgrade = {
  name: "Cloud Boots",
  does: "Jump again in the air.",
  joke: "From nothing at all. Don’t look down, it is rude.",
  brings: [
    "One more jump in the air.",
    "Two more, and each kicks who is below.",
  ],
  branch: "plunge",
  place: 0,
  levels: 2,
  cost: 200,
  growth: 2.4,
  change(stats, level) {
    stats.airJumps += level
    if (level >= 2) stats.airKick = 0.8
  },
}
