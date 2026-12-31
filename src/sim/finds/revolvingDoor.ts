import type { Find } from "./find"

/** What it does is in `heroes/knacks/door/revolving.ts`. */
export const revolvingDoor: Find = {
  name: "A Door That Can't Decide",
  line: "In, out, in, out. The hotel sent it back.",
  does: "Hold attack: the door spins, pulling enemies in.",
  more: "Let go, or get hurt, and it stops.",
  theme: "helpers",
  hero: "doorward",
  isSole: true,
}
