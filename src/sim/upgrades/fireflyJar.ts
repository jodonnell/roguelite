import type { Upgrade } from "./upgrade"

export const fireflyJar: Upgrade = {
  name: "Jar With a Loose Lid",
  does: "Fireflies fly out as you swing.",
  joke: "They know the way, and they know everybody.",
  brings: [
    "One firefly at a time.",
    "Two fireflies at a time.",
    "Three, and each flies on to a second enemy.",
  ],
  branch: "finds",
  place: 1,
  levels: 3,
  cost: 300,
  growth: 1.5,
  change(stats, level) {
    stats.strays = level
    if (level >= 3) stats.strayHelpings = 1
  },
}
