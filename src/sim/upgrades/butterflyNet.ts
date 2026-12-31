import type { Upgrade } from "./upgrade"

export const butterflyNet: Upgrade = {
  name: "The Butterfly Net",
  blurb: "Dash through what is thrown at you, and it is yours.",
  brings: [
    "What you dash through turns round, and flies at the nearest foe.",
    "It hits harder, and you can dash again at once.",
    "Each comes out of the net as three.",
  ],
  branch: "dash",
  place: 2,
  levels: 3,
  cost: 600,
  growth: 1.52,
}
