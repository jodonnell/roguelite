import type { Upgrade } from "./upgrade"

export const oneMoreSpoonful: Upgrade = {
  name: "One More Spoonful",
  does: "You have a little more health.",
  joke: "For grandmother. And one for the cat.",
  shows: "health",
  branch: "life",
  place: 5,
  levels: Infinity,
  cost: 900,
  growth: 1.14,
  needs: { type: "whole" },
  change(stats, level) {
    stats.health += 4 * level
  },
}
