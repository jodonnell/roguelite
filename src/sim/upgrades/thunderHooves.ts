import type { Upgrade } from "./upgrade"

export const thunderHooves: Upgrade = {
  name: "Thunder Under the Hooves",
  does: "Your gallop leaves fire behind you.",
  joke: "It ran like that before there were roads.",
  brings: [
    "It burns for a moment.",
    "It burns for longer.",
    "At full tilt, it flies at those whom you missed.",
  ],
  branch: "warhorse",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
}
