import type { Upgrade } from "./upgrade"

export const secondHelpings: Upgrade = {
  name: "Second Helpings",
  does: "Your fireflies fly on to more enemies.",
  joke: "One enemy is hardly a meal.",
  brings: [
    "They fly on to a second one.",
    "They fly on to a third.",
    "To a fourth, and they sting harder each time.",
  ],
  branch: "foxglove",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    stats.helpings = level
    if (level >= 3) stats.helpingGrows = 1.3
  },
}
