import type { Upgrade } from "./upgrade"

export const fallingPiano: Upgrade = {
  name: "Somebody’s Piano",
  does: "Plunge from high up: a piano follows.",
  joke: "It is out of tune now.",
  brings: [
    "It hits enemies, and notes fly off. One every 3 seconds.",
    "It hits harder, and more notes fly.",
    "It hits hardest, and holds all who are near.",
  ],
  branch: "plunge",
  place: 3,
  isGreat: true,
  levels: 3,
  cost: 800,
  growth: 1.5,
  needs: { type: "deep", count: 1 },
}
