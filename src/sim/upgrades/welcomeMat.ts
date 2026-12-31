import type { Upgrade } from "./upgrade"

export const welcomeMat: Upgrade = {
  name: "The Welcome Mat",
  blurb: "It lies before the doorward’s door. It is not meant.",
  brings: [
    "The first foe to come near the door trips over it, whenever it is set down.",
    "Two of them do.",
    "Four of them do, and it hurts twice as much.",
  ],
  branch: "doorward",
  place: 0,
  levels: 3,
  cost: 520,
  growth: 1.52,
}
