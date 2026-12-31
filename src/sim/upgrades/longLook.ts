import type { Upgrade } from "./upgrade"

export const longLook: Upgrade = {
  name: "Grandmother's Long Look",
  blurb: "Stand still for a moment. The thrust that follows is meant.",
  brings: [
    "The thrust hits more than twice as hard.",
    "It hits three times as hard.",
    "Four times as hard, and no shell, shield or ward stops it.",
  ],
  feather: 3,
  levels: 3,
  cost: 260,
  growth: 2.3,
  needs: { type: "gone", hero: "grandmother" },
  onlyFor: "grandmother",
  change(stats, level) {
    stats.patience = 0.6 + 0.8 * level
    if (level >= 3) stats.isMeant = true
  },
}
