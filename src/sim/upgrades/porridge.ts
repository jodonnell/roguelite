import { type Upgrade, upTo } from "./upgrade"

const STEPS = [12, 11, 10, 9, 8] as const

export const porridge: Upgrade = {
  name: "Thick Porridge",
  does: "You have more health.",
  joke: "The spoon stands up in it, and salutes.",
  shows: "health",
  branch: "life",
  place: 0,
  levels: 5,
  cost: 50,
  growth: 1.35,
  change(stats, level) {
    stats.health += upTo(STEPS, level)
  },
}
