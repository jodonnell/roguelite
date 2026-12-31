import type { Upgrade } from "./upgrade"

export const looseShoe: Upgrade = {
  name: "The Loose Shoe",
  blurb: "Win a horseshoe, and the old one has to go somewhere.",
  brings: [
    "It flies at the nearest foe, and rings.",
    "Two of them fly.",
    "It also flies when a shoe takes a hit for you.",
  ],
  branch: "warhorse",
  place: 1,
  levels: 3,
  cost: 680,
  growth: 1.52,
}
