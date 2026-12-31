import { type Upgrade, upTo } from "./upgrade"

const STEPS = [0.09, 0.05, 0.04, 0.04, 0.03] as const

export const ironPetticoat: Upgrade = {
  name: "The Iron Petticoat",
  does: "Hits hurt you much less.",
  joke: "One hears it coming. That is part of it.",
  shows: "harm",
  branch: "hide",
  place: 1,
  levels: 5,
  cost: 320,
  growth: 1.35,
  change(stats, level) {
    stats.harm -= upTo(STEPS, level)
  },
}
