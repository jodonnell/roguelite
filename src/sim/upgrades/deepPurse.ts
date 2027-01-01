import { type Upgrade, upTo } from "./upgrade"

const GOLD = [0.15, 0.1, 0.08, 0.07, 0.05] as const
/** So much more of the purse gets home with each level. All of them make it half. */
const HOME = [0.03, 0.04, 0.05, 0.06, 0.07] as const

/** The only one about gold. What gets home is the lucky one's otherwise: see `heaps.ts`. */
export const deepPurse: Upgrade = {
  name: "The Purse with Feet",
  does: "Find more gold. If you fall, lose less.",
  joke: "It knows the way. It won’t wait for you.",
  brings: [
    "15% more gold. 28% gets home if you fall.",
    "25% more gold. 32% gets home if you fall.",
    "33% more gold. 37% gets home if you fall.",
    "40% more gold. 43% gets home if you fall.",
    "45% more gold. 50% gets home if you fall.",
  ],
  branch: "gold",
  place: 0,
  levels: 5,
  cost: 150,
  growth: 1.7,
  change(stats, level) {
    stats.goldShare += upTo(GOLD, level)
    stats.coinReach += 80 + 40 * level
    stats.homeShare += upTo(HOME, level)
  },
}
