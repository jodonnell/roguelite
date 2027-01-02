import type { Upgrade } from "./upgrade"

export const swallowRibbon: Upgrade = {
  name: "Swallow Ribbon",
  does: "Nothing hurts you while you dash.",
  joke: "The swallow would like it back by autumn.",
  brings: [
    "You are safe for a whole dash.",
    "You can also dash again almost twice as soon.",
  ],
  branch: "dash",
  place: 0,
  levels: 2,
  cost: 150,
  growth: 4.2,
  change(stats, level) {
    stats.dashIsSafe = true
    if (level >= 2) stats.dashRest = Math.round(stats.dashRest * 0.6)
  },
}
