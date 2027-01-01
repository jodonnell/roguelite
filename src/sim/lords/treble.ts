import type { Lord } from "./lord"

export const treble = {
  part: 1,
  hall: "organLoft",
  seat: "huffkin",
  madeOf: "metal",
  pocket: "bell",
  attacks: {
    known: ["timber", "scale", "skylark", "yodel", "umbrella"],
    as: { dive: "skylark" },
    instead: { umbrella: "scale" },
    ideas: { umbrella: "umbrella" },
  },
  shots: {
    quaver: { batted: 1, trinket: "bell" },
    squeal: { batted: 1, isUncut: true, trinket: "bell" },
    groan: { isUncut: true, trinket: "bell" },
  },
} as const satisfies Lord
