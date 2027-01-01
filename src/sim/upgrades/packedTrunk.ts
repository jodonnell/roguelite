import type { Upgrade } from "./upgrade"

export const packedTrunk: Upgrade = {
  name: "The Packed Trunk",
  does: "Begin each run with a treasure you choose.",
  joke: "Packed by somebody who had never travelled.",
  brings: ["Choose one of three.", "Choose two of three."],
  branch: "finds",
  place: 3,
  isGreat: true,
  levels: 2,
  cost: 1700,
  growth: 1.5,
  needs: { type: "before", level: 1 },
}
