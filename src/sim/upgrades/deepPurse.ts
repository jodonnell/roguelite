import { type Upgrade, upTo } from "./upgrade"

const STEPS = [0.15, 0.1, 0.08, 0.07] as const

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
    stats.goldShare += upTo(STEPS, level)
    stats.coinReach += 80 + 40 * level
  },
}
