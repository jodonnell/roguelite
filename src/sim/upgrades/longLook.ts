import type { Upgrade } from "./upgrade"

export const longLook: Upgrade = {
  name: "Grandmother's Long Look",
  blurb: "Stand still for a moment. The thrust that follows is meant.",
  brings: [
    "The thrust hits more than twice as hard.",
    "It hits three times as hard.",
    "Four times as hard, and no shell, shield or ward stops it.",
  ],
  branch: "grandmother",
  place: 0,
  levels: 3,
  cost: 520,
  growth: 1.52,
  change(stats, level) {
    stats.patience = 0.6 + 0.8 * level
    if (level >= 3) stats.isMeant = true
  },
}
