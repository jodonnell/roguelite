import type { Upgrade } from "./upgrade"

export const lostProperty: Upgrade = {
  name: "The Lost Property Box",
  blurb: "Somebody left it for you, where each run begins.",
  brings: [
    "A bundle with three finds in it waits there. Take one.",
    "You may take two of them.",
  ],
  branch: "finds",
  place: 2,
  levels: 2,
  cost: 520,
  growth: 2.6,
}
