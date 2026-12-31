import type { Upgrade } from "./upgrade"

export const duet: Upgrade = {
  name: "Duet for Two Hands",
  blurb: "Hit a foe with weapon and knack in turn. Each answers the other.",
  brings: [
    "The answer hits two fifths harder.",
    "It hits three fifths harder.",
    "Four fifths harder, and all who stand around hear it.",
  ],
  branch: "knack",
  place: 0,
  levels: 3,
  cost: 440,
  growth: 1.56,

  change(stats, level) {
    stats.duet = 0.2 + 0.2 * level
    if (level >= 3) stats.duetRings = true
  },
}
