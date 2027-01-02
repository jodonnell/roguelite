import { type Upgrade, upTo } from "./upgrade"

/** What a pie heals, as a part of all health: one comes after each fight. */
const STEPS = [0.1, 0.08] as const

export const warmPie: Upgrade = {
  name: "A Warm Pie",
  does: "Clear a room, and a pie heals you.",
  joke: "Nobody has found out who bakes them.",
  shows: "pie",
  branch: "life",
  place: 2,
  levels: 2,
  cost: 180,
  growth: 3.05,
  needs: { type: "before", level: 1 },
  change(stats, level) {
    stats.pie += upTo(STEPS, level)
  },
}
