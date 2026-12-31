import type { Upgrade } from "./upgrade"

export const gossip: Upgrade = {
  name: "The Blade That Gossips",
  blurb: "Whoever you hit, the one you hit before hears all about it.",
  brings: [
    "A third of each blow is felt by the last other foe that you hit.",
    "Half of each blow is.",
    "It goes round: the last three foes feel it.",
  ],
  branch: "strike",
  place: 2,
  levels: 3,
  cost: 680,
  growth: 1.52,
}
