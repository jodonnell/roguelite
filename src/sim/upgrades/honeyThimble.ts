import { type Upgrade, upTo } from "./upgrade"

const STEPS = [1.5, 0.75, 0.75] as const

export const honeyThimble: Upgrade = {
  name: "Honey Thimble",
  does: "Every enemy you kill heals you.",
  joke: "It is a small thimble. They are small enemies.",
  shows: "mending",
  branch: "life",
  place: 1,
  levels: 3,
  cost: 160,
  growth: 1.5,
  change(stats, level) {
    stats.healthPerFoe += upTo(STEPS, level)
  },
}
