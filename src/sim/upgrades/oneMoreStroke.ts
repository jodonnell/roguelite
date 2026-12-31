import type { Upgrade } from "./upgrade"

export const oneMoreStroke: Upgrade = {
  name: "One More Stroke",
  blurb: "On the whetstone. There is always one more.",
  brings: ["All your blows hit a little harder: 2 in 100."],
  branch: "strike",
  place: 5,
  levels: Infinity,
  cost: 1500,
  growth: 1.14,
  needs: { type: "whole" },
  change(stats, level) {
    stats.damage *= 1 + 0.02 * level
  },
}
