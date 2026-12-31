import type { Upgrade } from "./upgrade"

export const butterKnife: Upgrade = {
  name: "The Giant’s Butter Knife",
  blurb: "Hit on and on without being hit, and a giant lends a hand.",
  brings: [
    "After a dozen good blows, a great knife comes down where you strike.",
    "Sooner. It leaves butter on the floor, and all near it slip.",
    "Sooner still, and then it scrapes along the floor, through everyone.",
  ],
  branch: "strike",
  place: 4,
  isGreat: true,
  levels: 3,
  cost: 1600,
  growth: 1.35,
  needs: { type: "lights", count: 8 },
}
