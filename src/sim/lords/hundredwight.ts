import type { Lord } from "./lord"

export const hundredwight = {
  part: 3,
  hall: "weighHouse",
  madeOf: "metal",
  pocket: "moon",
  gossip: {
    fear: "The Hundredwight? He has a soft spot for his little ones. Send one home, and he sees nothing else.",
    worth:
      "The Hundredwight has never been paid. He took it all in brass weights.",
    aim: "The Hundredwight sits in one pan. Jump into the other while his hands are off the chains.",
  },
  attacks: {
    known: ["heave", "ounces", "whirl", "leap", "hang", "bowl", "plumb"],
    instead: { bowl: "whirl", plumb: "ounces" },
    ideas: { bowl: "bowls", plumb: "plumb" },
  },
  shots: {
    ounce: { batted: 0.8, trinket: "brass" },
    hoop: { isUncut: true },
    plumb: { isUncut: true },
  },
} as const satisfies Lord
