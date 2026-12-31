import type { Upgrade } from "./upgrade"

export const honeyThimble: Upgrade = {
  name: "Honey Thimble",
  does: "Enemies that fall heal you.",
  joke: "It is a small thimble. They are small enemies.",
  shows: "mending",
  branch: "life",
  place: 1,
  levels: 3,
  cost: 160,
  growth: 1.5,
  change(stats, level) {
    stats.healthPerFoe += level
  },
}
