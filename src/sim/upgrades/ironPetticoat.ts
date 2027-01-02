import { type Upgrade, upTo } from "./upgrade"

/** Few and large: each takes a tenth of what hits still cost after the vest. */
const STEPS = [0.1, 0.09, 0.08] as const

export const ironPetticoat: Upgrade = {
  name: "The Iron Petticoat",
  does: "Hits hurt you much less.",
  joke: "Everybody hears you coming.",
  shows: "harm",
  branch: "hide",
  place: 1,
  levels: 3,
  cost: 550,
  growth: 1.5,
  needs: { type: "before", level: 1 },
  change(stats, level) {
    stats.harm -= upTo(STEPS, level)
  },
}
