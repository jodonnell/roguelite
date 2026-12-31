import type { Upgrade } from "./upgrade"

export const brambleGarters: Upgrade = {
  name: "Bramble Garters",
  blurb: "Dash through a foe, and it wishes that you hadn't.",
  feather: 15,
  levels: 3,
  cost: 240,
  growth: 2.4,
  needs: { type: "lit", upgrade: "swallowRibbon", level: 2 },
  change(stats, level) {
    stats.dashDamage = 0.4 + 0.4 * level
  },
}
