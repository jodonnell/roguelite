import { type Upgrade, upTo } from "./upgrade"

const STEPS = [0.1, 0.07, 0.06, 0.055, 0.048] as const

export const quiltedVest: Upgrade = {
  name: "The Quilted Vest",
  does: "Hits hurt you less.",
  joke: "Eleven volunteers, one winter.",
  shows: "harm",
  branch: "hide",
  place: 0,
  levels: 5,
  cost: 60,
  growth: 1.2,
  change(stats, level) {
    stats.harm -= upTo(STEPS, level)
  },
}
