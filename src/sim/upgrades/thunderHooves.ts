import type { Upgrade } from "./upgrade"

export const thunderHooves: Upgrade = {
  name: "Thunder Under the Hooves",
  does: "Your gallop leaves fire behind you.",
  joke: "It ran like that before there were roads.",
  brings: [
    "It burns for a moment.",
    "It burns for longer.",
    "At full speed it flies at enemies.",
  ],
  branch: "warhorse",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
}
