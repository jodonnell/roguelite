import type { Upgrade } from "./upgrade"

export const heldBreath: Upgrade = {
  name: "The Held Breath",
  blurb: "Dash through a blow as it falls, and the whole room holds still.",
  brings: [
    "All foes and all they threw hang there. Your next blow hits twice as hard.",
    "They hold their breath for longer, and the blow is harder.",
    "Longer still, and it can be done again and again.",
  ],
  branch: "dash",
  place: 4,
  isGreat: true,
  levels: 3,
  cost: 1600,
  growth: 1.35,
  needs: { type: "lights", count: 8 },
}
