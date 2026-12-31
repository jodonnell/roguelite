import type { Upgrade } from "./upgrade"

export const deepPurse: Upgrade = {
  name: "Deep Purse",
  does: "You find more gold.",
  joke: "Something moved in it. Best not to ask.",
  shows: "gold",
  branch: "gold",
  place: 0,
  levels: 4,
  cost: 150,
  growth: 1.7,
  change(stats, level) {
    stats.goldShare += 0.1 * level
    stats.coinReach += 60 * level
  },
}
