import { TAKEN_WITHIN } from "@/src/sim/loot"
import { type Upgrade, upTo } from "./upgrade"

const GOLD = [0.15, 0.18, 0.12] as const
/** So much more of the purse gets home with each level. All of them make it half. */
const HOME = [0.03, 0.09, 0.13] as const
/** Coins come from twice as far with each level: see `TAKEN_WITHIN` in `loot.ts`. */
const reachAt = (level: number) => TAKEN_WITHIN * (2 ** level - 1)

/** The only one about gold. What gets home is the lucky one's otherwise: see `heaps.ts`. */
export const deepPurse: Upgrade = {
  name: "The Purse with Feet",
  does: "Find more gold. If you die, lose less.",
  joke: "It knows the way. It won’t wait for you.",
  brings: [
    "15% more gold, from twice as far. If you die, you keep 28%.",
    "33% more gold, from 4 times as far. If you die, you keep 37%.",
    "45% more gold, from 8 times as far. If you die, you keep 50%.",
  ],
  branch: "gold",
  place: 0,
  levels: 3,
  cost: 150,
  growth: 4.2,
  change(stats, level) {
    stats.goldShare += upTo(GOLD, level)
    stats.coinReach += reachAt(level)
    stats.homeShare += upTo(HOME, level)
  },
}
