import type { Upgrade } from "./upgrade"

export const porridge: Upgrade = {
  name: "Thick Porridge",
  blurb: "More health, and a thick skin on it while it is full.",
  brings: [
    "20 more health. While it is full, a hit takes only half.",
    "20 more health.",
    "20 more health.",
    "20 more, and the first hit splashes: hot porridge for all near.",
    "20 more health.",
    "20 more. In each room, one hit that would fell you doesn't.",
  ],
  branch: "life",
  place: 0,
  levels: 6,
  cost: 80,
  growth: 1.4,
  change(stats, level) {
    stats.health += 20 * level
    stats.skin = 0.5
    if (level >= 4) stats.scald = 1
    if (level >= 6) stats.lastStand = true
  },
}
