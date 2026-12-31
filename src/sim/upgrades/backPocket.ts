import type { Upgrade } from "./upgrade"

export const backPocket: Upgrade = {
  name: "Somebody Else’s Pocket",
  does: "Stabs from behind hit much harder.",
  joke: "The other hand is in it already.",
  brings: [
    "Half as hard again.",
    "Twice as hard.",
    "Two and a half times as hard.",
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
