import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { layPiece } from "@/src/sim/gear/ground"
import { spillGold } from "@/src/sim/loot"
import { answerOddment } from "@/src/sim/secrets/recipe"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How high its hooks are over the floor. The last is higher than anybody jumps. */
export const HOOKS = [128, 212, 296, 392] as const
const HAT = { wide: 44, tall: 40 }
const POLE = { aside: 26, high: 150 }
/** So long after the last blow it climbs up by one again. */
const CLIMBS = 210
const ONE_BLOW = 16
/** What it is worth to get it down from the top by oneself. */
const FLIERS_GOLD = 24
/** What is under the hat if there is nothing to wear. */
const GOLD = 20

export const hatBox = ({ x, y, length }: Piece): Box =>
  boxAround(
    { x, y: y - HOOKS[Math.min(length, HOOKS.length - 1)] + HAT.tall / 2 },
    HAT.wide,
    HAT.tall,
  )

const take = (piece: Piece, run: Run) => {
  const { x, bottom: y } = { x: piece.x, ...hatBox(piece) }
  const isAtTop = piece.length === HOOKS.length - 1
  setState(piece, "taken")
  tell(run, piece, "taken", { x, y })
  if (!layPiece(run, run.at, piece)) spillGold(run, GOLD, x, y)
  if (isAtTop) spillGold(run, FLIERS_GOLD - GOLD / 2, x, y)
  answerOddment(run, piece, { x, y })
}

/** A hat on a stand. `length` is the hook that it hangs on now, from 0. */
export const hatTree: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "taken" ? [] : [boxAround(piece, POLE.aside, POLE.high)],
  struck(piece, run) {
    if (piece.state === "hops" && piece.steps < ONE_BLOW) return
    const at = { x: piece.x, y: hatBox(piece).bottom }
    if (!isPeaceful(run) || piece.length === 0) {
      tell(run, piece, "sways", at)
      return
    }
    piece.length -= 1
    setState(piece, "hops")
    tell(run, piece, "hops", at)
  },
  step(piece, run) {
    if (piece.state === "taken" || !isPeaceful(run)) return
    if (piece.steps >= ONE_BLOW && overlaps(boxOf(run.hero), hatBox(piece))) {
      take(piece, run)
      return
    }
    if (piece.length >= HOOKS.length - 1 || piece.steps < CLIMBS) return
    piece.length += 1
    setState(piece, "climbs")
    tell(run, piece, "climbs", { x: piece.x, y: hatBox(piece).bottom })
  },
}
