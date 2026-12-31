import type { Upgrade } from "./upgrade"

export const backPocket: Upgrade = {
  name: "Somebody Else's Pocket",
  blurb:
    "Stab a foe from behind: the knives go deeper, and its coins come out.",
  feather: 4,
  levels: 3,
  cost: 260,
  growth: 2.3,
  needs: { type: "gone", hero: "magpie" },
  onlyFor: "magpie",
  change(stats, level) {
    stats.backstab = 0.35 * level
  },
}
