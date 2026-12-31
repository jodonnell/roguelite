import type { Upgrade } from "./upgrade"

export const dogEar: Upgrade = {
  name: "The Dog’s Ear",
  does: "Cast each found spell one more time.",
  joke: "The dog hasn’t noticed yet.",
  brings: ["Two casts, not one.", "Three casts.", "Four casts."],
  branch: "finds",
  place: 0,
  levels: 3,
  cost: 180,
  growth: 1.6,
  change(stats, level) {
    stats.casts += level
  },
}
