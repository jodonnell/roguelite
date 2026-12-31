import type { Upgrade } from "./upgrade"

export const doorKnocker: Upgrade = {
  name: "The Second Knock",
  blurb: "Burst out of the door, and it slams once more behind you.",
  brings: [
    "A moment later it goes off again, half as hard.",
    "It goes off nearly as hard as the first time.",
    "It does so twice.",
  ],
  branch: "doorward",
  place: 1,
  levels: 3,
  cost: 680,
  growth: 1.52,
}
