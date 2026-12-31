import type { Upgrade } from "./upgrade"

export const oneMoreButton: Upgrade = {
  name: "One More Button",
  blurb: "In the jar with the others. One never knows.",
  brings: ["You find a little more gold: 3 in 100."],
  branch: "gold",
  place: 5,
  levels: Infinity,
  cost: 1500,
  growth: 1.14,
  needs: { type: "whole" },
  change(stats, level) {
    stats.goldShare += 0.03 * level
  },
}
