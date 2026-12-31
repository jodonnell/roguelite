import type { Upgrade } from "./upgrade"

export const helpingHand: Upgrade = {
  name: "The Helping Hand",
  blurb: "Use your knack well, and somebody much larger joins in.",
  brings: [
    "After a dozen hits of your knack, a great hand sweeps through the room.",
    "Sooner, and it sweeps harder.",
    "Sooner still. It takes all shots along, and comes back once more.",
  ],
  branch: "knack",
  place: 4,
  isGreat: true,
  levels: 3,
  cost: 1600,
  growth: 1.35,
  needs: { type: "lights", count: 8 },
}
