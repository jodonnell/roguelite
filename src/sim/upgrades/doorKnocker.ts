import type { Upgrade } from "./upgrade"

export const doorKnocker: Upgrade = {
  name: "The Second Knock",
  does: "Your door slams once more behind you.",
  joke: "It has forgotten its umbrella.",
  brings: [
    "The second slam is as hard as the first.",
    "The second slam is harder.",
    "It slams a third time.",
  ],
  branch: "doorward",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
}
