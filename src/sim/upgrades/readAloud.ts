import type { Upgrade } from "./upgrade"

export const readAloud: Upgrade = {
  name: "Read Aloud",
  blurb: "Read a spell aloud, and another page answers.",
  brings: [
    "Every third found spell that you cast sets off a second one, whichever it is.",
    "Every second one does.",
    "Each of them does.",
  ],
  branch: "finds",
  place: 4,
  isGreat: true,
  levels: 3,
  cost: 1600,
  growth: 1.35,
  needs: { type: "lights", count: 8 },
}
