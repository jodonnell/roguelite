import type { Upgrade } from "./upgrade"

export const fallingPiano: Upgrade = {
  name: "Somebody’s Piano",
  does: "Plunge, and a piano comes down too.",
  joke: "It is out of tune now.",
  brings: [
    "It crashes down, and notes fly off.",
    "It hits harder, and more notes fly.",
    "It hits hardest, and holds all who are near.",
  ],
  branch: "plunge",
  place: 3,
  isGreat: true,
  levels: 3,
  cost: 1000,
  growth: 1.5,
  needs: { type: "deep", count: 1 },
}
