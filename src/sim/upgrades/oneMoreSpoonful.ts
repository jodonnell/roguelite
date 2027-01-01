import type { Upgrade } from "./upgrade"

export const oneMoreSpoonful: Upgrade = {
  name: "One More Spoonful",
  does: "You have more health.",
  joke: "For grandmother. And one for the cat.",
  shows: "health",
  branch: "life",
  place: 6,
  levels: Infinity,
  cost: 900,
  growth: 1.15,
  needs: { type: "whole" },
  change(stats, level) {
    stats.health += 12 * level
  },
}
