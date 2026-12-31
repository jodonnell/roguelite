import type { Upgrade } from "./upgrade"

export const bakersDozen: Upgrade = {
  name: "The Baker’s Dozen",
  blurb: "What the miller’s flour has burst on stays white with it.",
  brings: [
    "Your next blow on it goes off like a small bang.",
    "The bang is larger.",
    "It dusts all that it hits, so that they go off in their turn.",
  ],
  branch: "miller",
  place: 1,
  levels: 3,
  cost: 680,
  growth: 1.52,
}
