import type { Upgrade } from "./upgrade"

export const longLook: Upgrade = {
  name: "Grandmother’s Long Look",
  does: "Stand still, and your next thrust hits harder.",
  joke: "One doesn’t hurry a sentence like that.",
  brings: [
    "More than twice as hard.",
    "Three times as hard.",
    "Four times as hard, and nothing guards against it.",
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
