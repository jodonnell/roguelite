import type { Upgrade } from "./upgrade"

export const brambleGarters: Upgrade = {
  name: "Bramble Garters",
  does: "Dash through enemies to hurt them.",
  joke: "Not to be worn at dances. Not again.",
  brings: [
    "Every dash hurts who is in its way.",
    "It does 50% more damage.",
    "Twice the damage, and it stops them for a moment.",
  ],
  branch: "dash",
  place: 1,
  levels: 3,
  cost: 280,
  growth: 1.5,
  needs: { type: "before", level: 1 },
  change(stats, level) {
    stats.dashDamage = 0.4 + 0.4 * level
    if (level >= 3) stats.thornSteps = 50
  },
}
