import type { Lord } from "./lord"

export const butlerfly = {
  part: 0,
  hall: "longTable",
  madeOf: "cloth",
  pocket: "ribbon",
  gossip: {
    fear: "The Butlerfly? Dropping something. He never has. Hit him often enough, and he will.",
    worth:
      "The Butlerfly never spent a tip. He never got one either, but he kept the saucer.",
    aim: "The Butlerfly? Keep at him, and his tower falls on his head. And his tray: hit it back. He will, too.",
  },
  attacks: {
    known: [
      "cloche",
      "napkin",
      "china",
      "tray",
      "above",
      "soup",
      "cloth",
      "pudding",
    ],
    // His tails are still folded, and the pudding isn't lit.
    instead: {
      above: "china",
      soup: "china",
      cloth: "napkin",
      pudding: "tray",
    },
  },
  shots: {
    broth: { isUncut: true },
    plate: { batted: 0.8 },
    pudding: { batted: 1.2 },
    splash: { isUncut: true },
    tray: { batted: 1.2 },
  },
} as const satisfies Lord
