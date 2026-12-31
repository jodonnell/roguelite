import { CELL } from "@/src/sim/grid"
import { shuffled, spotsIn } from "./places"
import { laidWith, over, put, type SecretKind } from "./secret"

/** So high over the floor, a basic jump gets there. */
const HIGH = 3
const FREE_OVER = 3

export const mothShelf: SecretKind = {
  sign: "Three moths that sit side by side in the empty air.",
  answer: "Jump up and land where they sit. There is a shelf.",
  lay(site) {
    const { run, keeper, rooms } = site
    for (const room of rooms) {
      const need = { aside: 2, over: HIGH + FREE_OVER }
      const [place] = shuffled(keeper, spotsIn(run, room, need))
      if (!place) continue
      const shelf = { x: place.x, y: place.y - HIGH * CELL }
      return laidWith({
        kind: "mothShelf",
        room,
        parts: [put(site, room, "mothShelf", shelf)],
        keepsake: put(site, room, "keepsake", over(shelf)),
      })
    }
    return null
  },
}
