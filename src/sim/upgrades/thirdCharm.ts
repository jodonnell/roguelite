import type { Upgrade } from "./upgrade"

export const thirdCharm: Upgrade = {
  name: "Third Time's a Charm",
  blurb: "Every third swing flies on without you.",
  brings: [
    "It flies as far as three steps.",
    "It hits harder, and flies farther.",
    "Harder and farther again, and straight through everyone.",
  ],
  branch: "strike",
  place: 3,
  levels: 3,
  cost: 960,
  growth: 1.52,
  needs: { type: "bosses", count: 1 },
  change(stats, level) {
    stats.charm = 0.5 + 0.2 * level
    stats.charmSteps = 12 + 6 * level
    if (level >= 3) stats.charmGoesOn = true
  },
}
