import type { Find } from "./find"

/** What it does is in `heroes/knacks/door/keep.ts`. */
export const spareRoom: Find = {
  name: "The Spare Room",
  line: "Breakfast is at eight. Nobody has made it yet.",
  does: "Your door locks up small enemies it slams.",
  more: "Burst out before they do, and they fly.",
  theme: "thorns",
  hero: "doorward",
  isSole: true,
}
