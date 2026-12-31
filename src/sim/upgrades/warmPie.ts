import type { Upgrade } from "./upgrade"

export const warmPie: Upgrade = {
  name: "A Warm Pie",
  does: "Cakes heal you more.",
  joke: "A pie isn’t a cake. The cakes don’t know.",
  shows: "cakes",
  branch: "life",
  place: 2,
  levels: 3,
  cost: 140,
  growth: 1.5,
  change(stats, level) {
    stats.cakeShare += 0.3 * level
  },
}
