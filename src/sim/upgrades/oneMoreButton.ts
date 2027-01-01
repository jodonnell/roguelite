import type { Upgrade } from "./upgrade"

export const oneMoreButton: Upgrade = {
  name: "One More Button",
  does: "Hits hurt you a little less.",
  joke: "On the vest, with the others. One never knows.",
  shows: "harm",
  branch: "hide",
  place: 4,
  levels: Infinity,
  cost: 900,
  growth: 1.14,
  needs: { type: "whole" },
  change(stats, level) {
    stats.harm *= 0.98 ** level
  },
}
