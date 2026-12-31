import type { Upgrade } from "./upgrade"

export const oldGrudges: Upgrade = {
  name: "Old Grudges",
  blurb: "Whoever felled the last of you will hear about it.",
  brings: [
    "Its kind takes a third more from you, and leaves twice the gold.",
    "It goes for those who felled the last three of you.",
    "The family forgets nobody: it goes for all who ever felled one.",
  ],
  branch: "gold",
  place: 3,
  levels: 3,
  cost: 720,
  growth: 1.52,
}
