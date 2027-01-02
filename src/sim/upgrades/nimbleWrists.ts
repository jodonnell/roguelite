import type { Upgrade } from "./upgrade"

export const nimbleWrists: Upgrade = {
  name: "Nimble Wrists",
  does: "Swing faster, and knock shots back.",
  joke: "Old Osbert wound clocks. All of them. Daily.",
  brings: [
    "Swings, bees and fireflies take 15% less time.",
    "They take 30% less time.",
    "They take 45% less time, and you hit all around you.",
  ],
  branch: "strike",
  place: 2,
  levels: 3,
  cost: 320,
  growth: 1.6,
  needs: { type: "before", level: 1 },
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
