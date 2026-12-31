import type { Upgrade } from "./upgrade"

export const deepPurse: Upgrade = {
  name: "Deep Purse",
  blurb: "More gold in everything, and it knows where to go.",
  brings: [
    "A seventh more gold, and coins come from farther away.",
    "A seventh more gold, from farther still.",
    "A seventh more gold. Coins bite the foes that they fly through.",
    "A seventh more gold, from nearly everywhere.",
    "A seventh more gold, and each room that you win pays you.",
  ],
  branch: "gold",
  place: 0,
  levels: 5,
  cost: 90,
  growth: 2,
  change(stats, level) {
    stats.goldShare += 0.15 * level
    stats.coinReach = 90 + 90 * level
    if (level >= 3) stats.coinBite = 0.12
    if (level >= 5) stats.roomPay = 10
  },
}
