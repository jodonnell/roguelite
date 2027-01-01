import type { Upgrade } from "./upgrade"

export const nimbleWrists: Upgrade = {
  name: "Nimble Wrists",
  does: "Swing faster, send bees faster, knock shots back.",
  joke: "Grandfather wound clocks. All of them. Daily.",
  brings: [
    "A little faster, and shots fly back.",
    "Faster still.",
    "Fastest, and all the way around you.",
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
    stats.beeRest = Math.round(stats.beeRest * part)
    stats.returnsShots = true
    if (level >= 3) stats.allRound = true
  },
}
