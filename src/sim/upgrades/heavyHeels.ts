import type { Upgrade } from "./upgrade"

export const heavyHeels: Upgrade = {
  name: "Heavy Heels",
  blurb: "Plunges hit harder, and shake what stands near.",
  brings: [
    "Landing a plunge hurts all who stand near.",
    "It hits harder, and reaches farther.",
    "Harder and farther again. All who are near fly up in the air.",
  ],
  feather: 12,
  levels: 3,
  cost: 160,
  growth: 2.5,
  change(stats, level) {
    stats.plunge += 0.2 * level
    stats.slamReach = 110 + 60 * level
    if (level >= 3) stats.heaves = true
  },
}
