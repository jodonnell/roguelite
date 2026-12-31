import type { Upgrade } from "./upgrade"

export const oneMoreStroke: Upgrade = {
  name: "One More Stroke",
  does: "You hit a little harder.",
  joke: "On the whetstone. There is always one more.",
  shows: "damage",
  branch: "strike",
  place: 6,
  levels: Infinity,
  cost: 900,
  growth: 1.14,
  needs: { type: "whole" },
  change(stats, level) {
    stats.might += 0.04 * level
  },
}
