import type { Upgrade } from "./upgrade"

export const hopscotch: Upgrade = {
  name: "Hopscotch Chalk",
  blurb: "Plunge from one head to the next, and don't touch the floor.",
  brings: [
    "Each bounce makes the next plunge harder, up to three.",
    "Up to six bounces count.",
    "After three, your landing sends a gust both ways.",
  ],
  feather: 22,
  levels: 3,
  cost: 190,
  growth: 2.4,
  needs: { type: "lit", upgrade: "heavyHeels", level: 2 },
  change(stats, level) {
    stats.hopDamage = 0.25
    stats.mostHops = level >= 2 ? 6 : 3
    if (level >= 3) stats.hopGust = true
  },
}
