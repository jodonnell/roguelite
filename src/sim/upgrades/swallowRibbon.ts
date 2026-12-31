import type { Upgrade } from "./upgrade"

export const swallowRibbon: Upgrade = {
  name: "Swallow Ribbon",
  blurb: "Dash through harm as if it weren't there.",
  brings: ["Nothing hurts in a dash.", "Dash twice before landing."],
  branch: "dash",
  place: 0,
  levels: 2,
  cost: 240,
  growth: 2.5,
  change(stats, level) {
    stats.dashIsSafe = true
    if (level >= 2) stats.dashes += 1
  },
}
