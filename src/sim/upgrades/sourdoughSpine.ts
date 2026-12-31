import type { Upgrade } from "./upgrade"

export const sourdoughSpine: Upgrade = {
  name: "Sourdough Spine",
  does: "No hit stops your swinging stone.",
  joke: "It has been standing in the cellar for a year.",
  brings: [
    "Hits in a swing also cost a quarter less.",
    "Hits in a swing cost two fifths less.",
    "They cost half, and make your blow harder.",
  ],
  branch: "miller",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    stats.steadiness = 0.1 + 0.15 * level
    if (level >= 3) stats.leaven = 0.6
  },
}
