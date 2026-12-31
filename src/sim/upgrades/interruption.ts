import type { Upgrade } from "./upgrade"

export const interruption: Upgrade = {
  name: "Pardon the Interruption",
  blurb: "Your knack gets a word in while a foe winds up to strike.",
  brings: [
    "A knack that hits a foe in its wind-up stops it, and leaves it seeing stars.",
    "Those who stand around are just as startled.",
    "It hits half as hard again, and what they threw flies back.",
  ],
  branch: "knack",
  place: 1,
  levels: 3,
  cost: 480,
  growth: 1.56,
}
