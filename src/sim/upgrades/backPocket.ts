import type { Upgrade } from "./upgrade"

export const backPocket: Upgrade = {
  name: "Somebody Else’s Pocket",
  does: "Your stabs hit harder from behind.",
  joke: "The other hand is in it already.",
  brings: [
    "50% more damage from behind.",
    "Twice the damage from behind.",
    "Two and a half times the damage.",
  ],
  branch: "magpie",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    stats.backstab = 0.5 * level
  },
}
