import type { Upgrade } from "./upgrade"

/** What he catches in his bell is answered twice as loud as what hits him. */
export const politeHelm: Upgrade = {
  name: "The Helm That Answers",
  does: "Catch a blow, and it hurts everybody near.",
  joke: "It only wants to be asked first.",
  brings: [
    "Duck in time. If you are hit, it does half.",
    "It hits half as hard again.",
    "It hits twice as hard as at first, and far off.",
  ],
  branch: "bellguard",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    stats.answer = 0.3 + 0.3 * level
    if (level >= 3) stats.answerFar = 160
  },
}
