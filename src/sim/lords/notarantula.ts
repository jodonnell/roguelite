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
    aim: "The Notarantula reads out what you get. Hit the page, and she gets it herself.",
  },
  attacks: {
    known: ["bath", "carpet", "cat", "all", "stab", "sign", "stamp"],
    // She hangs up these only once she has cracked.
    instead: { cat: "carpet", all: "bath", sign: "stab", stamp: "stab" },
  },
} as const satisfies Lord
