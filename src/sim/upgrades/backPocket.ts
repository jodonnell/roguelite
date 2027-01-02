import type { Upgrade } from "./upgrade"

export const backPocket: Upgrade = {
  name: "Somebody Else’s Pocket",
  does: "More flies back when you return an attack.",
  joke: "The other hand is in it already.",
  brings: [
    "One more piece flies along.",
    "Two more pieces fly along.",
    "Three more pieces fly along.",
  ],
  branch: "magpie",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    stats.throwsBack = level
  },
}
