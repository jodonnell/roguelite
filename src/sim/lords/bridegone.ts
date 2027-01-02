import type { Lord } from "./lord"

export const bridegone = {
  part: 3,
  hall: "longRoofs",
  madeOf: "cloth",
  pocket: "brass",
  gossip: {
    fear: "The Bridegone? Commitment. Don't ask him to hold anything, either.",
    worth:
      "The Bridegone had his wages sent after him. They haven't caught him.",
    aim: "The Bridegone drags his kettles after him. Hit those as he runs, and he is flat on his face.",
  },
  attacks: {
    known: ["boots", "bow", "feet", "spring", "string"],
    // He has to get to the washing first, and begins with the string short.
    instead: { bow: "feet", spring: "feet", string: "feet" },
  },
  shots: {
    boot: { batted: 1.5 },
    slipper: { batted: 1.5 },
  },
} as const satisfies Lord
