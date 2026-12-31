import type { Upgrade } from "./upgrade"

export const overripe: Upgrade = {
  name: "Overripe",
  blurb: "Whoever your knack has touched is ready to burst.",
  brings: [
    "If it falls soon after, it bursts, and hurts those around it.",
    "It bursts farther, and those it hits are ripe as well.",
    "And its seeds fly at whoever is left.",
  ],
  branch: "knack",
  place: 2,
  levels: 3,
  cost: 640,
  growth: 1.52,
}
