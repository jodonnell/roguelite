import { spillGold } from "@/src/sim/loot"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

/** How high over the floor the purse hangs: a jump and a blow. */
export const PURSE_HIGH = 236
const PURSE = { wide: 30, tall: 34 }
/** The longest thread, in cells. */
export const MOST_THREAD = 14
const GOLD = 30

/** A purse on a thread. `length` is how many cells of air there are over the floor. */
export const hungPurse: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: ({ state, x, y }) =>
    state === ""
      ? [
          {
            left: x - PURSE.wide,
            right: x + PURSE.wide,
            top: y - PURSE_HIGH - PURSE.tall,
            bottom: y - PURSE_HIGH + PURSE.tall,
          },
        ]
      : [],
  struck(piece, run) {
    const at = { x: piece.x, y: piece.y - PURSE_HIGH }
    if (!isPeaceful(run)) {
      tell(run, piece, "jingles", at)
      return
    }
    setState(piece, "cut")
    spillGold(run, GOLD, at.x, at.y)
    tell(run, piece, "found", at)
  },
}
