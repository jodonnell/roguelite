import type { Upgrade } from "./upgrade"

export const whetstone: Upgrade = {
  name: "River Whetstone",
  blurb: "All that you hit is hit a fifth harder.",
  page: { x: 38, y: 30 },
  levels: 6,
  cost: 35,
  growth: 1.5,
  change(stats, level) {
    stats.damage *= 1 + 0.2 * level
    stats.fireflyDamage *= 1 + 0.2 * level
    stats.beeDamage *= 1 + 0.2 * level
    stats.doorDamage *= 1 + 0.2 * level
  },
}
