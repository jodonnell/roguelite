import type { Upgrade } from "./upgrade"

export const fireflyJar: Upgrade = {
  name: "Jar With a Loose Lid",
  blurb: "Swing, and a firefly gets out now and then. They know the way.",
  feather: 6,
  levels: 3,
  cost: 420,
  growth: 2.4,
  needs: { type: "bosses", count: 1 },
  change(stats, level) {
    stats.strays = level
  },
}
