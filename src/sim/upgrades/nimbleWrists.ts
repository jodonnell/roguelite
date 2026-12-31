import type { Upgrade } from "./upgrade"

export const nimbleWrists: Upgrade = {
  name: "Nimble Wrists",
  blurb: "Swing faster, one after the other.",
  brings: [
    "Swings are a seventh quicker.",
    "A seventh quicker again.",
    "A seventh quicker again.",
  ],
  feather: 11,
  levels: 3,
  cost: 190,
  growth: 2.6,
  change(stats, level) {
    const part = 1 - 0.15 * level
    stats.windup = Math.max(1, Math.round(stats.windup * part))
    stats.recovery = Math.round(stats.recovery * part)
    stats.fireflyRest = Math.round(stats.fireflyRest * part)
  },
}
