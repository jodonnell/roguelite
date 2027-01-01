import type { Lord } from "./lord"

export const stenotaph = {
  part: 4,
  hall: "recordHall",
  madeOf: "stone",
  pocket: "ink",
  gossip: {
    fear: "The Stenotaph? His own notes. Strike twice, step aside, and let him read it back.",
    worth:
      "The Stenotaph was paid by the word. He has never spent any of it on himself.",
    aim: "The Stenotaph jumps at where you are. By then it should be where you were.",
  },
  attacks: {
    known: [
      "stamp",
      "cross",
      "blots",
      "rule",
      "bellows",
      "quilt",
      "clapper",
      "stop",
      "stays",
      "echo",
    ],
    // An echo of the hero's own words is nothing that he does.
    instead: { stop: "cross", stays: "cross", echo: "cross" },
    ideas: { stop: "stop", stays: "stays" },
  },
  byPieces: { greatRecord: "echo" },
} as const satisfies Lord
