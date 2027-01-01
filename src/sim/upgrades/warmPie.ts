import { type Upgrade, upTo } from "./upgrade"

/** What a pie heals, as a part of all health: one comes after each fight. */
const STEPS = [0.08, 0.04, 0.03] as const

export const warmPie: Upgrade = {
  name: "A Warm Pie",
  does: "Clear a room, and a pie heals you.",
  joke: "Nobody has found out who bakes them.",
  shows: "pie",
  branch: "life",
  place: 2,
  levels: 3,
  cost: 140,
  growth: 1.5,
  change(stats, level) {
    stats.pie += upTo(STEPS, level)
  },
}
