import type { Upgrade } from "./upgrade"

export const slipstream: Upgrade = {
  name: "Coat-Tail Wind",
  blurb: "A dash takes along whoever is light enough.",
  brings: [
    "Light foes are swept along, and hurt whomever they bump into.",
    "It sweeps up more of them, and the bump is harder.",
    "Where the dash ends, the wind goes on by itself.",
  ],
  branch: "dash",
  place: 3,
  levels: 3,
  cost: 760,
  growth: 1.52,
}
