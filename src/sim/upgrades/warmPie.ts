import { type Upgrade, upTo } from "./upgrade"

const STEPS = [0.35, 0.3, 0.25] as const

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
    stats.cakeShare += upTo(STEPS, level)
  },
}
