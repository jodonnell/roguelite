import type { Upgrade } from "./upgrade"

export const dogEar: Upgrade = {
  name: "The Dog's Ear",
  blurb: "It keeps the page. Spells that you find on your way wait for you.",
  brings: [
    "Keep two casts of a found spell, not one.",
    "Keep three. Each cast blows foes and shots away.",
    "Keep four. The first cast in each room costs nothing.",
  ],
  branch: "finds",
  place: 0,
  levels: 3,
  cost: 380,
  growth: 1.56,

  change(stats, level) {
    stats.casts += level
    if (level >= 2) stats.loosePages = true
    if (level >= 3) stats.givesCast = true
  },
}
