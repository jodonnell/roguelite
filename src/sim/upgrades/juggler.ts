import type { Upgrade } from "./upgrade"

export const juggler: Upgrade = {
  name: "The Juggler’s Rule",
  blurb:
    "Never the same thing twice: each other way to hit keeps a ball in the air.",
  brings: [
    "Swing, plunge, knack or shot: up to three balls, a tenth more damage each.",
    "Four balls, and they stay up for longer.",
    "With four up, all of them fly at your foes.",
  ],
  branch: "knack",
  place: 3,
  levels: 3,
  cost: 760,
  growth: 1.52,
}
