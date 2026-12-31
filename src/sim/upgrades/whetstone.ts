import type { Upgrade } from "./upgrade"

export const whetstone: Upgrade = {
  name: "River Whetstone",
  blurb: "All that you hit is hit harder.",
  brings: [
    "Blows hit a fifth harder.",
    "A fifth harder again.",
    "A fifth harder again.",
    "A fifth harder again.",
    "A fifth harder again.",
    "A fifth harder again.",
  ],
  feather: 10,
  levels: 6,
  cost: 140,
  growth: 2.4,
  change(stats, level) {
    stats.damage *= 1 + 0.2 * level
    stats.fireflyDamage *= 1 + 0.2 * level
  },
}
