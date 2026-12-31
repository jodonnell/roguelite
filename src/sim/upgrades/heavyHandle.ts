import type { Upgrade } from "./upgrade"

export const heavyHandle: Upgrade = {
  name: "The Heavier Handle",
  does: "You hit much harder.",
  joke: "The rest of the anvil is still in the garden.",
  shows: "damage",
  branch: "strike",
  place: 3,
  levels: 6,
  cost: 300,
  growth: 1.35,
  change(stats, level) {
    stats.might += 0.2 * level
  },
}
