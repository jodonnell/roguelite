import { CELL } from "@/src/sim/grid"
import { shuffled, spotsIn } from "@/src/sim/secrets/places"
import { laidWith, put, type SecretKind } from "@/src/sim/secrets/secret"

/** It has to be carried at least this far, and not to the other end of a great hall. */
const NEAREST = 8 * CELL
const FARTHEST = 24 * CELL
/** So many places for the cup are tried. */
const TRIES = 6

export const fullCup: SecretKind = {
  sign: "A cup of tea, full to the brim, and an empty saucer far from it.",
  answer:
    "Carry it there on your head. Whoever dashes, strikes or drops spills.",
  lay(site) {
    const { run, keeper, rooms } = site
    for (const room of rooms) {
      const spots = shuffled(keeper, spotsIn(run, room, { aside: 1, over: 4 }))
      for (const from of spots.slice(0, TRIES)) {
        const to = spots.find(({ x, y }) => {
          const away = Math.abs(x - from.x)
          const isFlat = Math.abs(y - from.y) <= 9 * CELL
          return away >= NEAREST && away <= FARTHEST && isFlat
        })
        if (!to) continue
        const parts = [
          put(site, room, "fullCup", from),
          put(site, room, "saucer", to),
        ]
        return laidWith({ kind: "fullCup", room, parts, keepsake: -1 })
      }
    }
    return null
  },
}
