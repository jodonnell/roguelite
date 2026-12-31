import type { Upgrade } from "./upgrade"

export const oneMoreSpoonful: Upgrade = {
  name: "One More Spoonful",
  blurb: "For grandmother. And one for the cat.",
  brings: ["3 more health."],
  branch: "life",
  place: 5,
  levels: Infinity,
  cost: 1500,
  growth: 1.14,
  needs: { type: "whole" },
  change(stats, level) {
    stats.health += 3 * level
  },
}
