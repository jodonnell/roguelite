import { type Upgrade, upTo } from "./upgrade"

/** Few and large, so that each saves most heroes a hit from somebody. */
const STEPS = [0.14, 0.11, 0.09] as const

export const quiltedVest: Upgrade = {
  name: "The Quilted Vest",
  does: "Hits hurt you less.",
  joke: "Eleven volunteers, one winter.",
  shows: "harm",
  branch: "hide",
  place: 0,
  levels: 3,
  cost: 110,
  growth: 1.55,
  change(stats, level) {
    stats.harm -= upTo(STEPS, level)
  },
}
