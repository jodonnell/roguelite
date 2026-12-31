import type { Upgrade } from "./upgrade"

export const secondHelpings: Upgrade = {
  name: "Second Helpings",
  blurb: "One foe doesn't fill the witch's fireflies. They fly on to the next.",
  brings: [
    "They fly on to a second foe.",
    "They fly on to a third.",
    "They fly on to a fourth, and sting harder each time.",
  ],
  branch: "foxglove",
  place: 0,
  levels: 3,
  cost: 520,
  growth: 1.52,
  change(stats, level) {
    stats.helpings = level
    if (level >= 3) stats.helpingGrows = 1.3
  },
}
