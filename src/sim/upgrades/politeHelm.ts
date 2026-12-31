import type { Upgrade } from "./upgrade"

export const politeHelm: Upgrade = {
  name: "The Helm That Answers",
  does: "Hits on you hurt all enemies near.",
  joke: "It only wants to be asked first.",
  brings: [
    "The helm rings back as hard as a good blow.",
    "It hits half as hard again.",
    "Harder again, and it sends shots back.",
  ],
  branch: "bellguard",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    stats.answer = 0.6 + 0.6 * level
    if (level >= 3) stats.answersShots = true
  },
}
