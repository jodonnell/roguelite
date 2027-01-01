import type { Upgrade } from "./upgrade"

/** What he catches in his bell is answered twice as loud as what hits him. */
export const politeHelm: Upgrade = {
  name: "The Helm That Answers",
  does: "Hits on your bell hurt enemies near you.",
  joke: "It only wants to be asked first.",
  brings: [
    "Duck in time. If you are hurt instead, it does half.",
    "50% more damage.",
    "Twice the damage, and it reaches farther.",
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
