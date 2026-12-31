import type { Upgrade } from "./upgrade"

export const inkFingers: Upgrade = {
  name: "Inky Fingers",
  blurb: "A found spell leaves ink on your hands. Shake it off.",
  brings: [
    "For a while after a cast, each swing throws a blot of ink at a foe.",
    "For longer, and two blots at a time.",
    "Whoever is inked can’t see for a moment.",
  ],
  branch: "finds",
  place: 3,
  levels: 3,
  cost: 760,
  growth: 1.52,
}
