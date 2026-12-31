import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

export const DRAWER_WIDTH = 4 * CELL
export const DRAWER_HEIGHT = 1.2 * CELL
/** It slides for so long. It holds the hero once it is half out. */
export const SLIDE_STEPS = 14
/** With one more out, the desk would fall over: the first goes back in. */
const MOST_OUT = 3
const STUCK_HITS = 3
const STUCK_GOLD = 40

const isDrawer = ({ kind }: Piece) =>
  kind === "drawer" || kind === "stuckDrawer"
const isOut = ({ state }: Piece) => state === "out"

const boxOfDrawer = ({ x, y }: Piece): Box => ({
  left: x - DRAWER_WIDTH / 2,
  right: x + DRAWER_WIDTH / 2,
  top: y,
  bottom: y + DRAWER_HEIGHT,
})

const pull = (piece: Piece, run: Run) => {
  setState(piece, "out")
  tell(run, piece, "slides")
  const out = run.rooms[run.at].pieces.filter(
    (other) => isDrawer(other) && isOut(other),
  )
  if (out.length <= MOST_OUT) return
  const [first] = out.sort((a, b) => b.steps - a.steps)
  setState(first, "in")
  tell(run, first, "shuts")
}

const ledges: FurnitureKind["ledges"] = (piece) => {
  if (!isOut(piece) || piece.steps < SLIDE_STEPS / 2) return [NOWHERE]
  const { left, right, top } = boxOfDrawer(piece)
  return [{ left, right, y: top }]
}
const boxes: FurnitureKind["boxes"] = (piece) =>
  isOut(piece) ? [] : [boxOfDrawer(piece)]

/** Its knob. */
const asks: FurnitureKind["asks"] = (piece) => {
  if (isOut(piece)) return []
  const { x, y } = piece
  const [middle, half] = [y + DRAWER_HEIGHT / 2, CELL / 3]
  return [
    {
      left: x - half,
      right: x + half,
      top: middle - half,
      bottom: middle + half,
    },
  ]
}

/** A drawer of a great desk. A blow has it slide out, and then it can be stood on. */
export const drawer: FurnitureKind = { ledges, boxes, asks, struck: pull }

/** One that sticks. It takes some blows, and has gold in it. */
export const stuckDrawer: FurnitureKind = {
  ledges,
  boxes,
  asks,
  struck(piece, run) {
    // Once it has been out, it goes as easily as the others.
    if (piece.state === "" && piece.hits < STUCK_HITS) {
      tell(run, piece, "sticks")
      return
    }
    if (piece.state === "") spillGold(run, STUCK_GOLD, piece.x, piece.y)
    pull(piece, run)
  },
}
