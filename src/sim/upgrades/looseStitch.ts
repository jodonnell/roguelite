import type { Upgrade } from "./upgrade"

export const looseStitch: Upgrade = {
  name: "The Loose Stitch",
  blurb:
    "When the grandmother answers a blow, a stitch goes in everyone’s hem.",
  brings: [
    "All who are near her answer trip, and stay down for a moment.",
    "It reaches farther, and they stay down for longer.",
    "And half of her answer is felt by each of them.",
  ],
  branch: "grandmother",
  place: 1,
  levels: 3,
  cost: 680,
  growth: 1.52,
}
