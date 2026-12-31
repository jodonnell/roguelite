import type { Upgrade } from "./upgrade"

export const swallowRibbon: Upgrade = {
  name: "Swallow Ribbon",
  does: "Nothing hurts you while you dash.",
  joke: "The swallow would like it back by autumn.",
  brings: [
    "You are safe for a whole dash.",
    "You can also dash again sooner.",
    "You can dash again even sooner.",
  ],
  branch: "dash",
  place: 0,
  levels: 3,
  cost: 150,
  growth: 1.5,
  change(stats, level) {
    stats.dashIsSafe = true
    stats.dashRest = Math.round(stats.dashRest * (1.2 - 0.2 * level))
  },
}
