import type { Upgrade } from "./upgrade"

export const swallowRibbon: Upgrade = {
  name: "Swallow Ribbon",
  does: "Nothing hurts you while you dash.",
  joke: "The swallow would like it back by autumn.",
  brings: [
    "You are safe for as long as a dash lasts.",
    "And you can dash again sooner.",
    "Sooner again.",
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
