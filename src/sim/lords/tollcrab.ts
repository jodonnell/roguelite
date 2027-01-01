import type { Lord } from "./lord"

export const tollcrab = {
  part: 0,
  hall: "bellChamber",
  madeOf: "bell",
  pocket: "bell",
  gossip: {
    fear: "The Tollcrab? Being jumped on. It bears that three times, and then it shouts.",
    worth:
      "The Tollcrab keeps the tolls in its bell. That is why it sounds so full.",
    aim: "The Tollcrab runs at people. Jump, and be where it has already been.",
  },
  attacks: {
    known: [
      "scuttle",
      "toll",
      "clapper",
      "peal",
      "hang",
      "nip",
      "pounce",
      "pull",
      "guest",
    ],
    as: {
      rebound: "scuttle",
      clapperAgain: "clapper",
      drop: "hang",
      nipAgain: "nip",
      pounceAgain: "pounce",
      fetch: "guest",
    },
    // It has its house on at the start.
    instead: { nip: "scuttle", pounce: "hang", pull: "toll", guest: "toll" },
    ideas: { guest: "guest" },
  },
  byPieces: { ownHouse: "pull", thrownBell: "guest" },
  shots: {
    bell: { isUncut: true, trinket: "bell" },
    chip: { trinket: "bell" },
    clapper: {},
    shard: {},
  },
} as const satisfies Lord
