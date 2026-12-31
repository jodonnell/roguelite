import type { Upgrade } from "./upgrade"

export const thirdCharm: Upgrade = {
  name: "Third Time's a Charm",
  blurb: "Every third swing flies on without you.",
  feather: 23,
  levels: 3,
  cost: 480,
  growth: 2.3,
  needs: { type: "bosses", count: 3 },
  change(stats, level) {
    stats.charm = 0.5 + 0.2 * level
    stats.charmSteps = 12 + 6 * level
  },
}
