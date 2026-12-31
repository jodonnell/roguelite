import type { Upgrade } from "./upgrade"

export const whetstone: Upgrade = {
  name: "River Whetstone",
  blurb: "Hit harder, and hardest the first time.",
  brings: [
    "A fifth harder. The first blow to an unhurt foe bites deeper.",
    "A fifth harder again.",
    "A fifth harder. First blows strike sparks, which fly to others.",
    "A fifth harder again.",
    "A fifth harder. First blows strike three sparks.",
    "A fifth harder. Whoever falls bursts into sparks.",
  ],
  branch: "strike",
  place: 0,
  levels: 6,
  cost: 280,
  growth: 1.56,
  change(stats, level) {
    stats.damage *= 1 + 0.2 * level
    stats.fireflyDamage *= 1 + 0.2 * level
    stats.beeDamage *= 1 + 0.2 * level
    stats.doorDamage *= 1 + 0.2 * level
    stats.keen = 0.5
    if (level >= 3) stats.keenSparks = level >= 5 ? 3 : 2
    if (level >= 6) stats.lastSparks = 3
  },
}
