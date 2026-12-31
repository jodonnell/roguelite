import type { Upgrade } from "./upgrade"

export const doorKnocker: Upgrade = {
  name: "The Second Knock",
  does: "Your door slams once more behind you.",
  joke: "It has forgotten its umbrella.",
  brings: [
    "A moment later, and just as hard.",
    "Harder than the first time.",
    "And then once more.",
  ],
  branch: "doorward",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
}
