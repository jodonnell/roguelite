import type { Lord } from "./lord"

export const notarantula = {
  part: 4,
  hall: "lastWill",
  madeOf: "wax",
  pocket: "ink",
  gossip: {
    fear: "The Notarantula? The cat. She can't get up while it sits on her.",
    worth:
      "The Notarantula keeps the small change of every will. That is three hundred years of it.",
    aim: "The Notarantula reads out what you get. Hit one page, and she gets it herself. One, mind, and no more.",
  },
  attacks: {
    known: ["bath", "carpet", "silver", "cat"],
  },
  shots: {
    spoon: { batted: 1.1 },
  },
} as const satisfies Lord
