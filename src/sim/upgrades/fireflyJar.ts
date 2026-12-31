import type { Upgrade } from "./upgrade"

export const fireflyJar: Upgrade = {
  name: "Jar With a Loose Lid",
  blurb: "Swing, and a firefly gets out now and then. They know the way.",
  brings: [
    "One firefly at a time.",
    "Two at a time.",
    "Three at a time, and each flies on to a second foe.",
  ],
  feather: 6,
  levels: 3,
  cost: 420,
  growth: 2.4,
  needs: { type: "bosses", count: 1 },
  change(stats, level) {
    stats.strays = level
    if (level >= 3) stats.strayHelpings = 1
  },
}
