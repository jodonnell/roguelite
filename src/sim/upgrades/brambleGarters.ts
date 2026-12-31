import type { Upgrade } from "./upgrade"

export const brambleGarters: Upgrade = {
  name: "Bramble Garters",
  blurb: "Dash through foes to hurt them.",
  brings: [
    "A dash hurts all that it goes through.",
    "The thorns are longer: they hurt half as much again.",
    "Longer still, and whoever you dash through is caught in them.",
  ],
  branch: "dash",
  place: 1,
  levels: 3,
  cost: 480,
  growth: 1.56,
  change(stats, level) {
    stats.dashDamage = 0.4 + 0.4 * level
    if (level >= 3) stats.thornSteps = 50
  },
}
