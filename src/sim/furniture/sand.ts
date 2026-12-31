import { type Body, type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** The mark is the cork. The sand above it is so high, and so wide. */
export const UPPER_HIGH = 3 * CELL
export const UPPER_WIDE = 14 * CELL
/** How far under the cork the floor is, how wide, and how far it rises. */
export const LOWER_DOWN = 7 * CELL
export const LOWER_WIDE = 22 * CELL
export const RISE = 3 * CELL
export const RUN_STEPS = 420
const CORK = 0.7 * CELL

/** How much has run down, from 0 to 1. */
export const runOf = ({ state, steps }: Piece) =>
  state === "" ? 0 : state === "runs" ? Math.min(1, steps / RUN_STEPS) : 1

const upperTop = (piece: Piece) =>
  piece.y - CELL - UPPER_HIGH * (1 - runOf(piece))
const lowerTop = (piece: Piece) => piece.y + LOWER_DOWN - RISE * runOf(piece)

const corkOf = ({ x, y }: Piece): Box => ({
  left: x - CORK,
  right: x + CORK,
  top: y - CORK,
  bottom: y + CORK,
})
const pop = (piece: Piece, run: Run) => {
  setState(piece, "runs")
  tell(run, piece, "pops")
}

/** So early the hero is nudged aside, and so fast, or it would jump a whole cell. */
const HEADROOM = 12
const NUDGE = 4

const isHeadInStone = (body: Body, grid: Grid, room = 0) => {
  const { left, right, top: head } = boxOf(body)
  const top = head - room
  return isStoneAt(grid, left, top) || isStoneAt(grid, right - 1, top)
}

/** The bulb gets narrower upwards, and who is at its edge is pushed inwards by that. */
const pushInwards = (body: Body, piece: Piece, grid: Grid) => {
  const inwards = body.x < piece.x ? 1 : -1
  for (let i = 0; i < CELL && isHeadInStone(body, grid); i += 1) {
    body.x += inwards
  }
}

/** What lies on the lower sand goes up with it. */
const lift = (piece: Piece, run: Run) => {
  const top = lowerTop(piece)
  const { loot, props, foes, grid } = run.rooms[run.at]
  const isBelow = ({ x, y }: { x: number; y: number }) =>
    Math.abs(x - piece.x) < LOWER_WIDE / 2 && y > top && y < top + RISE + CELL
  for (const prop of props) if (isBelow(prop)) prop.y = top
  for (const one of loot) {
    if (!isBelow(one)) continue
    one.y = top
    one.vy = Math.min(0, one.vy)
  }
  for (const foe of foes) {
    if (!isBelow({ x: foe.x, y: boxOf(foe).bottom })) continue
    foe.y = top
    foe.vy = Math.min(0, foe.vy)
    pushInwards(foe, piece, grid)
  }
  // The hero goes up with the ledge that it stands on.
  const { hero } = run
  if (piece.state !== "runs" || !hero.isGrounded || !isBelow(hero)) return
  if (isHeadInStone(hero, grid, HEADROOM)) {
    hero.x += hero.x < piece.x ? NUDGE : -NUDGE
  }
  pushInwards(hero, piece, grid)
}

/**
 * The sand of a great egg timer. A blow at the cork lets it run: the sand above sinks,
 * and lays bare what is in it, and the floor below rises with all that is on it.
 */
export const sand: FurnitureKind = {
  ledges: (piece) => [
    {
      left: piece.x - UPPER_WIDE / 2,
      right: piece.x + UPPER_WIDE / 2,
      y: upperTop(piece),
    },
    {
      left: piece.x - LOWER_WIDE / 2,
      right: piece.x + LOWER_WIDE / 2,
      y: lowerTop(piece),
    },
  ],
  boxes: (piece) => (piece.state === "" ? [corkOf(piece)] : []),
  struck: pop,
  step(piece, run) {
    // Whoever sinks through the sand from above knocks the cork out too.
    if (piece.state === "" && overlaps(corkOf(piece), boxOf(run.hero))) {
      pop(piece, run)
    }
    if (piece.state === "runs" && piece.steps >= RUN_STEPS) {
      setState(piece, "done")
      tell(run, piece, "done", { x: piece.x, y: lowerTop(piece) })
    }
    if (piece.state !== "") lift(piece, run)
  },
}
