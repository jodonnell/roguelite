import type { Upgrade } from "./upgrade"

export const barnacles: Upgrade = {
  name: "Barnacles",
  blurb: "They have been on that boat for longer than the angler.",
  brings: [
    "When the boat takes a hit for you, they snap at all who are near.",
    "They snap harder, and farther.",
    "They hold on to whomever they get.",
  ],
  branch: "angler",
  place: 1,
  levels: 3,
  cost: 680,
  growth: 1.52,
}
