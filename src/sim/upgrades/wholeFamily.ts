import type { Upgrade } from "./upgrade"

export const wholeFamily: Upgrade = {
  name: "The Whole Family",
  blurb: "Hit one of them, and you have hit them all. Once in each room.",
  brings: [
    "When you are hurt, three who went before step out of their frames and strike.",
    "Five of them come.",
    "Seven of them come, and they hit half as hard again.",
  ],
  branch: "gold",
  place: 4,
  isGreat: true,
  levels: 3,
  cost: 1600,
  growth: 1.35,
  needs: { type: "lights", count: 8 },
}
