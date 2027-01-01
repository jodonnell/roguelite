import type { Upgrade } from "./upgrade"

export const longGoodbye: Upgrade = {
  name: "The Long Goodbye",
  does: "Killed enemies fly on, and hit the others.",
  joke: "They never could leave without a word to everybody.",
  brings: ["Whoever they kill flies on as well."],
  branch: "strike",
  place: 5,
  isGreat: true,
  levels: 1,
  cost: 1150,
  growth: 1,
  needs: { type: "before", level: 1 },
}
