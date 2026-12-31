import type { Upgrade } from "./upgrade"

export const backPocket: Upgrade = {
  name: "Somebody Else's Pocket",
  blurb:
    "Stab a foe from behind: the knives go deeper, and its coins come out.",
  brings: [
    "Stabs from behind hit a third harder, and empty the pocket.",
    "They hit two thirds harder.",
    "Twice as hard. An emptied pocket lets you dash again at once.",
  ],
  branch: "magpie",
  place: 0,
  levels: 3,
  cost: 520,
  growth: 1.52,
  change(stats, level) {
    stats.backstab = 0.35 * level
    if (level >= 3) stats.pocketDash = true
  },
}
