import type { Upgrade } from "./upgrade"

export const heavyHeels: Upgrade = {
  name: "Heavy Heels",
  does: "Your plunge shakes the ground around you.",
  joke: "The neighbours below have written again.",
  brings: [
    "Landing a plunge hurts all who stand near.",
    "It hits harder, and reaches farther.",
    "Harder and farther again, and all who are near fly up.",
  ],
  branch: "plunge",
  place: 1,
  levels: 3,
  cost: 260,
  growth: 1.5,
  change(stats, level) {
    stats.plunge += 0.2 * level
    stats.slamReach = 110 + 60 * level
    if (level >= 3) stats.heaves = true
  },
}
