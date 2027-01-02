import type { Lord } from "./lord"

export const tallboyar = {
  part: 2,
  hall: "topDrawer",
  madeOf: "wood",
  pocket: "ribbon",
  gossip: {
    fear: "The Tallboyar? His own two hands. Be gone as they clap, and he can't get them apart.",
    worth:
      "The Tallboyar never threw a thing away. There is gold in him, between the socks.",
    aim: "The Tallboyar? Go up him. Strike the cuff that grabs at you, and it pulls you to the next lock.",
  },
  attacks: {
    known: ["grabs", "shuts", "claps", "leans", "slaps"],
    // Whoever comes in doesn't stand on him yet.
    instead: { shuts: "grabs", leans: "grabs", slaps: "grabs" },
  },
} as const satisfies Lord
