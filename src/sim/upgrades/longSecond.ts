import type { Upgrade } from "./upgrade"

export const longSecond: Upgrade = {
  name: "The Long Second",
  does: "Dash through an attack, and enemies almost stop.",
  joke: "It was meant for somebody who was late.",
  brings: ["For 2 seconds only you are fast. Then it rests for 5."],
  branch: "dash",
  place: 3,
  isGreat: true,
  levels: 1,
  cost: 1400,
  growth: 1,
  needs: { type: "before", level: 1 },
}
