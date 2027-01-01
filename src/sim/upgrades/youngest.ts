import type { Upgrade } from "./upgrade"

export const youngest: Upgrade = {
  name: "The Youngest",
  does: "A chick fights for you, and keeps growing.",
  joke: "It believes that you are its mother.",
  brings: ["Each enemy that falls makes it bigger."],
  branch: "life",
  place: 5,
  isGreat: true,
  levels: 1,
  cost: 2300,
  growth: 1,
  needs: { type: "before", level: 2 },
}
