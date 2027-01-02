import type { Lord } from "./lord"

export const insomniarch = {
  part: 1,
  hall: "wakingRoom",
  madeOf: "cloth",
  pocket: "brass",
  gossip: {
    fear: "The Insomniarch? He counts sheep. He has never got to three.",
    worth:
      "The Insomniarch keeps his gold in the mattress. It isn't as if he lies on it.",
    aim: "The Insomniarch can't help counting a sheep that comes at him. So send him some back.",
  },
  attacks: {
    known: ["snuff", "crook", "sheep", "clocks", "topple"],
    instead: { topple: "snuff" },
  },
  shots: {
    alarm: { batted: 1.6 },
    sheep: { batted: 0.9 },
  },
} as const satisfies Lord
