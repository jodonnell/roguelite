import { type Upgrade, upTo } from "./upgrade"

/** Whole numbers, as each is seen to rise from who was killed. */
const STEPS = [2, 2] as const

export const honeyThimble: Upgrade = {
  name: "Honey Thimble",
  does: "Every enemy you kill heals you.",
  joke: "It is a small thimble. They are small enemies.",
  shows: "mending",
  branch: "life",
  place: 1,
  levels: 2,
  cost: 190,
  growth: 3.3,
  change(stats, level) {
    stats.healthPerFoe += upTo(STEPS, level)
  },
}
