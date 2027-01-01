import type { Lord } from "./lord"

export const eiderdowager = {
  part: 2,
  hall: "dryingLoft",
  madeOf: "cloth",
  pocket: "brass",
  gossip: {
    fear: "The Eiderdowager? Her own voice. Send a honk back, and she has to swallow it.",
    worth: "The Eiderdowager is all down. But there are rings in the down.",
    aim: "The Eiderdowager sews her way into the air before she flies it. Vain, you see.",
  },
  attacks: {
    known: [
      "swoop",
      "tuck",
      "pillows",
      "quills",
      "hem",
      "honk",
      "leak",
      "moult",
    ],
    as: { recoil: "swoop" },
  },
  shots: {
    honk: { batted: 1, isUncut: true, trinket: "bell" },
    pillow: { batted: 1, trinket: "ribbon" },
    quill: { batted: 0.35, trinket: "ribbon" },
    button: { trinket: "ribbon" },
    down: { trinket: "ribbon" },
  },
} as const satisfies Lord
