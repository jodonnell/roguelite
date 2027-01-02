import type { Upgrade } from "./upgrade"

export const oneMoreStroke: Upgrade = {
  name: "One More Stroke",
  does: "You hit harder.",
  joke: "On the whetstone. There is always one more.",
  shows: "damage",
  branch: "strike",
  place: 6,
  levels: Infinity,
  cost: 2100,
  growth: 1.45,
  needs: { type: "whole" },
  change(stats, level) {
    stats.might += 0.25 * level
  },
}
