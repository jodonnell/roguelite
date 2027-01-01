import type { Lord } from "./lord"

export const tallboyar = {
  part: 2,
  hall: "topDrawer",
  madeOf: "wood",
  pocket: "ribbon",
  gossip: {
    fear: "The Tallboyar? Whoever jumps on a drawer that rattles. The bottom falls out of it, and he can't breathe.",
    worth:
      "The Tallboyar never threw a thing away. There is gold in him, between the socks.",
    aim: "The Tallboyar? Go up him. Strike the cuff that grabs at you, and it pulls you to the next lock.",
  },
  attacks: {
    known: ["grabs", "shuts", "drops", "leans"],
    // Whoever comes in doesn't stand on him yet.
    instead: { shuts: "grabs", leans: "grabs" },
  },
  shots: {
    mothball: { batted: 1.2 },
  },
} as const satisfies Lord
