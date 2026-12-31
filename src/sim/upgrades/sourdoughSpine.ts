import type { Upgrade } from "./upgrade"

export const sourdoughSpine: Upgrade = {
  name: "Sourdough Spine",
  does: "No hit stops your swinging stone.",
  joke: "It has been standing in the cellar for a year.",
  brings: [
    "And hits in a swing cost a quarter less.",
    "They cost two fifths less.",
    "Little more than half, and they go into your blow.",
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
