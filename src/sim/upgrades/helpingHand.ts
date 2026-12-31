import type { Upgrade } from "./upgrade"

export const helpingHand: Upgrade = {
  name: "The Helping Hand",
  does: "Your hero’s spell calls a giant’s hand.",
  joke: "It means well. It has always meant well.",
  brings: [
    "It sweeps through the room, then rests.",
    "It hits harder, and rests less.",
    "It takes shots along, and comes back.",
  ],
  branch: "finds",
  place: 2,
  isGreat: true,
  levels: 3,
  cost: 1000,
  growth: 1.5,
  needs: { type: "deep", count: 1 },
}
