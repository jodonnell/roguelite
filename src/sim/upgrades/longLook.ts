import type { Upgrade } from "./upgrade"

export const longLook: Upgrade = {
  name: "Grandmother’s Long Look",
  does: "Stand still first: your next hit is harder.",
  joke: "One doesn’t hurry a sentence like that.",
  brings: [
    "Stand for a moment, and do more than twice the damage.",
    "Three times the damage.",
    "Four times the damage, and nobody can block it.",
  ],
  branch: "grandmother",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    stats.patience = 0.6 + 0.8 * level
    if (level >= 3) stats.isMeant = true
  },
}
