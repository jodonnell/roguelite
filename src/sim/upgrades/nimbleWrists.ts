import type { Upgrade } from "./upgrade"

export const nimbleWrists: Upgrade = {
  name: "Nimble Wrists",
  does: "Swing faster, and knock shots back.",
  joke: "Grandfather wound clocks. All of them. Daily.",
  brings: [
    "Swings are quicker, and shots that they hit fly back.",
    "Quicker again.",
    "Quicker again, and swings go all the way round.",
  ],
  branch: "strike",
  place: 2,
  levels: 3,
  cost: 320,
  growth: 1.6,
  change(stats, level) {
    const part = 1 - 0.15 * level
    stats.windup = Math.max(1, Math.round(stats.windup * part))
    stats.recovery = Math.round(stats.recovery * part)
    stats.fireflyRest = Math.round(stats.fireflyRest * part)
    stats.returnsShots = true
    if (level >= 3) stats.allRound = true
  },
}
