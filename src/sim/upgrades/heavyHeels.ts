import type { Upgrade } from "./upgrade"

export const heavyHeels: Upgrade = {
  name: "Heavy Heels",
  blurb: "Plunges hit harder, and shake what stands near.",
  brings: [
    "Landing a plunge hurts all who stand near.",
    "It hits harder, and reaches farther.",
    "Harder and farther again. All who are near fly up in the air.",
  ],
  branch: "plunge",
  place: 1,
  levels: 3,
  cost: 320,
  growth: 1.6,
  // The first one that a family buys is before it, and this is soon seen.
  needs: { type: "before", level: 1 },
  change(stats, level) {
    stats.plunge += 0.2 * level
    stats.slamReach = 110 + 60 * level
    if (level >= 3) stats.heaves = true
  },
}
