import type { Upgrade } from "./upgrade"

/** What it does is in `tricks/bought/longLook.ts`. */
export const longLook: Upgrade = {
  name: "Grandmother’s Long Look",
  does: "Your strike after a step back is harder.",
  joke: "She never had to say a word.",
  brings: [
    "Strike back half as hard again.",
    "Strike back twice as hard.",
    "All enemies on your thread feel all of it.",
  ],
  branch: "grandmother",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
}
