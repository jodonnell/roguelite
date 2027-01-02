import type { Lord } from "./lord"

export const eiderdowager = {
  part: 2,
  hall: "dryingLoft",
  madeOf: "cloth",
  pocket: "brass",
  gossip: {
    fear: "The Eiderdowager? Her own voice. Send a honk back, and she has to swallow it.",
    worth: "The Eiderdowager is all down. But there are rings in the down.",
    aim: "The Eiderdowager never looks where she flies. Pull her washing down in front of her.",
  },
  attacks: {
    known: ["swoop", "tuck", "pillows", "peck", "honk", "leak"],
    as: { recoil: "swoop", flop: "tuck" },
  },
  shots: {
    honk: { batted: 1, isUncut: true, trinket: "bell" },
    pillow: { batted: 1, trinket: "ribbon" },
  },
} as const satisfies Lord
