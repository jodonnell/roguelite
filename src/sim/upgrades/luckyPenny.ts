import { type Upgrade, upTo } from "./upgrade"

const STEPS = [0.08, 0.065, 0.06, 0.05, 0.045] as const

export const luckyPenny: Upgrade = {
  name: "The Lucky Penny",
  does: "Some blows hit for double damage.",
  joke: "Heads, you win. It has two of them.",
  shows: "lucky",
  branch: "strike",
  place: 1,
  levels: 5,
  cost: 120,
  growth: 1.4,
  change(stats, level) {
    stats.luck += upTo(STEPS, level)
  },
}
