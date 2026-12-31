import type { Upgrade } from "./upgrade"

export const brambleGarters: Upgrade = {
  name: "Bramble Garters",
  blurb: "Dash through foes to hurt them.",
  brings: [
    "A dash hurts all that it goes through.",
    "The thorns are longer: they hurt half as much again.",
    "Longer still, and whoever you dash through is caught in them.",
  ],
  feather: 15,
  levels: 3,
  cost: 240,
  growth: 2.4,
  needs: { type: "lit", upgrade: "swallowRibbon", level: 1 },
  change(stats, level) {
    stats.dashDamage = 0.4 + 0.4 * level
    if (level >= 3) stats.thornSteps = 50
  },
}
