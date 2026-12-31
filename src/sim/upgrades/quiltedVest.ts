import type { Upgrade } from "./upgrade"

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
    stats.harm -= 0.0667 * level
  },
}
