import type { Upgrade } from "./upgrade"

export const heavyHandle: Upgrade = {
  name: "The Heavier Handle",
  does: "You hit much harder.",
  joke: "The rest of the anvil is still in the garden.",
  shows: "damage",
  branch: "strike",
  place: 3,
  levels: 3,
  cost: 760,
  growth: 2.15,
  change(stats, level) {
    stats.might += 0.4 * level
  },
}
