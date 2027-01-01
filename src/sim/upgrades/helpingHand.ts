import type { Upgrade } from "./upgrade"

export const helpingHand: Upgrade = {
  name: "The Helping Hand",
  does: "Hit with your knack: a giant’s hand follows.",
  joke: "It means well. It has always meant well.",
  brings: [
    "It sweeps through the room, then rests for 10 seconds.",
    "It hits harder, and rests for only 8 seconds.",
    "It sweeps twice, stops shots, and rests for 6 seconds.",
  ],
  branch: "finds",
  place: 2,
  isGreat: true,
  levels: 3,
  cost: 1000,
  growth: 1.5,
  needs: { type: "deep", count: 1 },
}
