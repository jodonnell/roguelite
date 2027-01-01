import type { Upgrade } from "./upgrade"

export const youngest: Upgrade = {
  name: "The Youngest",
  does: "A chick fights for you, and keeps growing.",
  joke: "It believes that you are its mother.",
  brings: ["It grows after 8, 24 and 55 kills."],
  branch: "life",
  place: 5,
  isGreat: true,
  levels: 1,
  cost: 1150,
  growth: 1,
  needs: { type: "before", level: 1 },
}
