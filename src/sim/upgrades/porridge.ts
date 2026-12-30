import type { Upgrade } from "./upgrade"

export const porridge: Upgrade = {
  name: "Thick Porridge",
  blurb: "20 more health.",
  page: { x: 14, y: 30 },
  levels: 6,
  cost: 100,
  growth: 1.45,
  change(stats, level) {
    stats.health += 20 * level
  },
}
