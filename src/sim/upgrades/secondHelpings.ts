import type { Upgrade } from "./upgrade"

export const secondHelpings: Upgrade = {
  name: "Second Helpings",
  blurb: "One foe doesn't fill the witch's fireflies. They fly on to the next.",
  brings: [
    "They fly on to a second foe.",
    "They fly on to a third.",
    "They fly on to a fourth, and sting harder each time.",
  ],
  feather: 0,
  levels: 3,
  cost: 260,
  growth: 2.3,
  needs: { type: "gone", hero: "foxglove" },
  onlyFor: "foxglove",
  change(stats, level) {
    stats.helpings = level
    if (level >= 3) stats.helpingGrows = 1.3
  },
}
