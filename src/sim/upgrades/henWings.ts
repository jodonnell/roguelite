import type { Upgrade } from "./upgrade"

export const henWings: Upgrade = {
  name: "A Pair of Wings",
  does: "Hold jump, and fly.",
  joke: "Nobody told them that hens can’t fly.",
  brings: ["Fly for a moment, then glide. Land to fly again."],
  branch: "plunge",
  place: 4,
  isGreat: true,
  levels: 1,
  cost: 1450,
  growth: 1,
  needs: { type: "before", level: 1 },
}
