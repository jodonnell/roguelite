import type { Lord } from "./lord"

export const tollcrab = {
  part: 0,
  hall: "bellChamber",
  madeOf: "bell",
  pocket: "bell",
  gossip: {
    fear: "The Tollcrab? Its own bell. Hit that often enough, and it sees stars.",
    worth:
      "The Tollcrab keeps the tolls in its bell. That is why it sounds so full.",
    aim: "The Tollcrab runs at people. Jump, and be where it has already been.",
  },
  attacks: {
    known: [
      "scuttle",
      "toll",
      "clap",
      "clapper",
      "peal",
      "hang",
      "swing",
      "nip",
      "pounce",
      "pull",
      "guest",
    ],
    as: {
      clapperAgain: "clapper",
      drop: "hang",
      nipAgain: "nip",
      pounceAgain: "pounce",
      fetch: "guest",
    },
    // It has its house on at the start.
    instead: {
      clap: "toll",
      nip: "scuttle",
      pounce: "hang",
      pull: "toll",
      guest: "toll",
    },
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
