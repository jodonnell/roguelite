import { type Upgrade, upTo } from "./upgrade"

const STEPS = [0.133, 0.06, 0.05, 0.05, 0.04] as const

export const quiltedVest: Upgrade = {
  name: "The Quilted Vest",
  does: "Hits hurt you less.",
  joke: "Eleven aunts, one winter.",
  shows: "harm",
  branch: "hide",
  place: 0,
  levels: 5,
  cost: 60,
  growth: 1.35,
  change(stats, level) {
    stats.harm -= upTo(STEPS, level)
  },
}
