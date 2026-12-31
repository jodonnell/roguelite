import type { Upgrade } from "./upgrade"

export const boilingOver: Upgrade = {
  name: "Boiling Over",
  blurb: "Hurt you badly, and the lid comes off. Once in each room.",
  brings: [
    "Below a third of your health, you hit half as hard again for a while.",
    "Steam hisses out all around you, and hurts whoever is near.",
    "You hit twice as hard, and the whistle blows all away.",
  ],
  branch: "life",
  place: 4,
  isGreat: true,
  levels: 3,
  cost: 1600,
  growth: 1.35,
  needs: { type: "lights", count: 8 },
}
