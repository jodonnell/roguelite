import { type Upgrade, upTo } from "./upgrade"

/** One hit in eight, in four and in three: that is known without counting. */
const STEPS = [0.13, 0.12, 0.08] as const

export const luckyPenny: Upgrade = {
  name: "The Lucky Penny",
  does: "Some hits do double damage.",
  joke: "Heads, you win. It has two of them.",
  shows: "lucky",
  branch: "strike",
  place: 1,
  levels: 3,
  cost: 120,
  growth: 3,
  change(stats, level) {
    stats.luck += upTo(STEPS, level)
  },
}
