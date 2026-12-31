import type { Upgrade } from "./upgrade"

export const whetstone: Upgrade = {
  name: "River Whetstone",
  does: "You hit harder.",
  joke: "It was such a calm river, before.",
  shows: "damage",
  branch: "strike",
  place: 0,
  levels: 5,
  cost: 60,
  growth: 1.35,
  change(stats, level) {
    stats.might += 0.067 * level
  },
}
