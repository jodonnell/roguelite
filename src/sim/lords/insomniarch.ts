import type { Lord } from "./lord"

export const insomniarch = {
  part: 1,
  hall: "wakingRoom",
  madeOf: "cloth",
  pocket: "brass",
  gossip: {
    fear: "The Insomniarch? A shout, right into the ear. Wait until he holds it out to you.",
    worth:
      "The Insomniarch keeps his gold in the mattress. It isn't as if he lies on it.",
    aim: "The Insomniarch strikes where it was loud. Be loud, and be off. Or hold quite still.",
  },
  attacks: { known: ["snuff", "crook", "sheep", "clocks"] },
  shots: {
    alarm: { batted: 1.6 },
    sheep: { batted: 0.9 },
  },
} as const satisfies Lord
