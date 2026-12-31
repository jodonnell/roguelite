import type { Upgrade } from "./upgrade"

export const mothCoat: Upgrade = {
  name: "Moths in the Coat",
  does: "In each room, moths take hits for you.",
  joke: "They have eaten worse.",
  brings: [
    "One moth takes one hit.",
    "Two moths take two hits.",
    "Three moths take three hits.",
  ],
  branch: "hide",
  place: 2,
  isGreat: true,
  levels: 3,
  cost: 900,
  growth: 1.5,
  change(stats, level) {
    stats.moths += level
  },
}
