import type { Upgrade } from "./upgrade"

export const brambleGarters: Upgrade = {
  name: "Bramble Garters",
  does: "Dash through enemies to hurt them.",
  joke: "Not to be worn at dances. Not again.",
  brings: [
    "A dash hurts all that it goes through.",
    "The thorns are longer, and hurt half as much again.",
    "Longer still, and they hold whoever you dash through.",
  ],
  branch: "dash",
  place: 1,
  levels: 3,
  cost: 280,
  growth: 1.5,
  change(stats, level) {
    stats.dashDamage = 0.4 + 0.4 * level
    if (level >= 3) stats.thornSteps = 50
  },
}
