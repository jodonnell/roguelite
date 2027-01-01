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
} as const satisfies Lord
