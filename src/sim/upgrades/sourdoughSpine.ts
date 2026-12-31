import type { Upgrade } from "./upgrade"

export const sourdoughSpine: Upgrade = {
  name: "Sourdough Spine",
  blurb:
    "Once the Miller's stone swings, no hit stops it, and each costs less.",
  brings: [
    "Hits in a swing cost a quarter less.",
    "They cost two fifths less.",
    "Little more than half, and what hits the stone goes into its blow.",
  ],
  branch: "miller",
  place: 0,
  levels: 3,
  cost: 520,
  growth: 1.52,
  change(stats, level) {
    stats.steadiness = 0.1 + 0.15 * level
    if (level >= 3) stats.leaven = 0.6
  },
}
