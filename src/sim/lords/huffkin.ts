import type { Lord } from "./lord"

export const huffkin = {
  part: 1,
  hall: "organLoft",
  madeOf: "wood",
  pocket: "brass",
  gossip: {
    fear: "Huffkin and the Dame? Each other. If he runs into her, they won't speak.",
    worth:
      "Huffkin and the Dame are paid by the hour. It has been a very long hour.",
    aim: "Huffkin and the Dame? Stand by her, and jump when he comes. He can't stop in time.",
  },
  attacks: {
    known: ["barge", "puffs", "chord", "flop", "pogo", "rope", "umbrella"],
    // He hops about on her pipe, and she still needs that.
    instead: { pogo: "barge", rope: "chord", umbrella: "puffs" },
    ideas: { rope: "rope", umbrella: "umbrella" },
  },
  shots: {
    puff: { batted: 1, trinket: "ribbon" },
  },
} as const satisfies Lord
