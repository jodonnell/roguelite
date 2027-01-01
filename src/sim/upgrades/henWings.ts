import type { Upgrade } from "./upgrade"

export const henWings: Upgrade = {
  name: "A Pair of Wings",
  does: "Hold jump, and fly.",
  joke: "Hens can’t fly. Nobody has told these two.",
  brings: ["Then glide. Land to rest them."],
  branch: "plunge",
  place: 4,
  isGreat: true,
  levels: 1,
  cost: 1450,
  growth: 1,
  needs: { type: "before", level: 1 },
}
