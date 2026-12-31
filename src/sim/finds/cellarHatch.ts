import type { Find } from "./find"

/** What it does is in `heroes/knacks/door/hatch.ts`. */
export const cellarHatch: Find = {
  name: "The Cellar Hatch",
  line: "It was only ever a door because someone stood it up.",
  does: "Your door lies flat and flings everyone up.",
  more: "Stand on it, and you fly too.",
  theme: "crits",
  hero: "doorward",
  isSole: true,
}
