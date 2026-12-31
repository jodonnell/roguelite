import type { Upgrade } from "./upgrade"

export const porridge: Upgrade = {
  name: "Thick Porridge",
  blurb: "More health for everyone who comes after.",
  brings: [
    "20 more health.",
    "20 more health.",
    "20 more health.",
    "20 more health.",
    "20 more health.",
    "20 more health.",
  ],
  feather: 7,
  levels: 6,
  cost: 80,
  growth: 2,
  change(stats, level) {
    stats.health += 20 * level
  },
}
