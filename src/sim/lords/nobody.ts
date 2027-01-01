import type { Lord } from "./lord"

export const nobody = {
  hall: "underTheBed",
  madeOf: "glass",
  pocket: "bell",
  attacks: { known: ["slap", "sweep", "clap"] },
} as const satisfies Lord
