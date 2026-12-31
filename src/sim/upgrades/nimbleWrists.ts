import type { Upgrade } from "./upgrade"

export const nimbleWrists: Upgrade = {
  name: "Nimble Wrists",
  blurb: "Swing faster, and from where nobody expects it.",
  brings: [
    "Swings are quicker. Right out of a dash, one cuts at once.",
    "Quicker again. Shots that you cut fly back.",
    "Quicker again. Swings go all the way round, behind you too.",
  ],
  branch: "strike",
  place: 1,
  levels: 3,
  cost: 380,
  growth: 1.64,
  change(stats, level) {
    const part = 1 - 0.15 * level
    stats.windup = Math.max(1, Math.round(stats.windup * part))
    stats.recovery = Math.round(stats.recovery * part)
    stats.fireflyRest = Math.round(stats.fireflyRest * part)
    stats.dashCut = true
    if (level >= 2) stats.returnsShots = true
    if (level >= 3) stats.allRound = true
  },
}
