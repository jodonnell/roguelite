import type { Upgrade } from "./upgrade"

export const fallingPiano: Upgrade = {
  name: "Somebody’s Piano",
  blurb: "Plunge from high up, and you don’t come down alone.",
  brings: [
    "From five steps up, a piano lands with you. Its notes fly both ways.",
    "Four steps are enough, and more notes fly.",
    "Three are enough, and the last chord holds all who are near.",
  ],
  branch: "plunge",
  place: 4,
  isGreat: true,
  levels: 3,
  cost: 1600,
  growth: 1.35,
  needs: { type: "lights", count: 8 },
}
