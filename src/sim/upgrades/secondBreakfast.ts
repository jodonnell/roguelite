import type { Upgrade } from "./upgrade"

export const secondBreakfast: Upgrade = {
  name: "The Second Breakfast",
  does: "You have much more health.",
  joke: "The first one was only for practice.",
  shows: "health",
  branch: "life",
  place: 3,
  levels: 6,
  cost: 280,
  growth: 1.35,
  needs: { type: "before", level: 1 },
  change(stats, level) {
    stats.health += 20 * level
  },
}
