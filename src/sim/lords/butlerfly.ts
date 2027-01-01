import type { Lord } from "./lord"

export const butlerfly = {
  part: 0,
  hall: "longTable",
  madeOf: "cloth",
  pocket: "ribbon",
  gossip: {
    fear: "The Butlerfly? Dropping something. He never has. Send his dishes back, and he has to catch them.",
    worth:
      "The Butlerfly never spent a tip. He never got one either, but he kept the saucer.",
    aim: "The Butlerfly? Strike the plates back at him, and let the soup go by. With three in his hands, one tap will do.",
  },
  attacks: {
    known: ["china", "cloche", "napkin", "above", "cloth", "pudding"],
    // All that he had on his tray, and no longer could hold.
    as: { round: "china" },
    // His tails are still folded, and the pudding isn't lit.
    instead: { above: "china", cloth: "china", pudding: "cloche" },
  },
  shots: {
    broth: { isUncut: true },
    cloche: { batted: 0.5 },
    plate: { batted: 0.4 },
    pudding: { batted: 0.6 },
  },
} as const satisfies Lord
