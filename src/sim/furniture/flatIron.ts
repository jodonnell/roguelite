import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  begin,
  crush,
  FELLS,
  isResting,
  readyPart,
  spend,
  stagger,
  strikerAt,
} from "./fight"
import { type FurnitureKind, type Piece, setState } from "./piece"

/** Its sole, from the middle to each end, and how high it is with its handle. */
export const IRON_HALF = 1.85 * CELL
export const IRON_HIGH = 2.1 * CELL
/** Its sole hangs so high over the floor, if there is room. */
const HANGS = 5.6 * CELL
/** The end of its cord is so high over the floor, and can be struck so far beside it. */
export const TASSEL_HIGH = 1.15 * CELL
const CORD_ASIDE = 20
/** It creaks for so long: time to get out from under it, from its middle. */
export const CREAK_STEPS = 32
const GRAVITY = 2.4
const MOST_SPEED = 34
const HERO_DAMAGE = 16
/** The floor shakes so far to each side of its middle. */
const SHAKES = 4 * CELL
const SHAKE_DAMAGE = 14
const SHAKE_STUN = 34
/** It lies there for so long before it is pulled up again. */
const LIES_PART = 0.16

/** What its rope is tied to: the first thing over it that holds. */
export const hookOf = ({ homeX, homeY }: Piece, grid: Grid): number => {
  const column = Math.floor(homeX / CELL)
  let row = Math.floor((homeY - 1) / CELL)
  while (row > 0 && cellAt(grid, column, row) === "empty") row -= 1
  return (row + 1) * CELL
}

/** How high its sole is when it hangs ready. */
const readyAt = (piece: Piece, grid: Grid): number =>
  Math.max(piece.homeY - HANGS, hookOf(piece, grid) + IRON_HIGH + CELL / 3)

const boxAt = ({ x }: Piece, top: number, bottom: number): Box => ({
  left: x - IRON_HALF,
  right: x + IRON_HALF,
  top,
  bottom,
})

const cordOf = (piece: Piece, grid: Grid): Box => ({
  left: piece.x - CORD_ASIDE,
  right: piece.x + CORD_ASIDE,
  top: readyAt(piece, grid),
  bottom: piece.homeY - TASSEL_HIGH,
})

const land = (piece: Piece, run: Run) => {
  const { x, homeY } = piece
  for (const foe of run.rooms[run.at].foes) {
    const isNear = Math.abs(foe.x - x) < SHAKES + foe.width / 2
    if (!isNear || !foe.isGrounded || Math.abs(foe.y - homeY) > CELL) continue
    crush(piece, run, foe, SHAKE_DAMAGE, foe.x < x ? -1 : 1)
    stagger(foe, SHAKE_STUN)
  }
  run.events.push({ type: "slammed", x, y: homeY, reach: SHAKES })
  spend(piece, run)
}

/**
 * The iron of somebody with very large shirts. It hangs on a rope, with a cord below
 * it. Whoever pulls that has it come down on all that is there, and is wise to leave.
 */
export const flatIron: FurnitureKind = {
  boxes: (piece, run) =>
    piece.state === "" ? [cordOf(piece, run.rooms[run.at].grid)] : [],
  struck: begin,
  step(piece, run) {
    const { grid, foes } = run.rooms[run.at]
    const { homeY } = piece
    const high = readyAt(piece, grid)
    if (isResting(piece, run)) {
      const part = Math.max(0, readyPart(piece) - LIES_PART) / (1 - LIES_PART)
      piece.y = homeY - (homeY - high) * part
      return
    }
    if (piece.state === "") {
      piece.y = high
      piece.wasY = high
      if (strikerAt(run, cordOf(piece, grid))) begin(piece, run)
    }
    if (piece.state === "warns" && piece.steps >= CREAK_STEPS) {
      setState(piece, "acts")
      piece.vy = 0
    }
    if (piece.state !== "acts") return
    const { y } = piece
    piece.vy = Math.min(MOST_SPEED, piece.vy + GRAVITY)
    piece.y = Math.min(homeY, y + piece.vy)
    // All that its sole has gone through in this step.
    const under = boxAt(piece, y - IRON_HIGH / 2, piece.y)
    for (const foe of foes) {
      if (!overlaps(under, boxOf(foe))) continue
      crush(piece, run, foe, FELLS, foe.x < piece.x ? -1 : 1)
    }
    if (overlaps(under, boxOf(run.hero)))
      hurtHero(run, HERO_DAMAGE, piece.x, { piece: piece.kind })
    if (piece.y === homeY) land(piece, run)
  },
}
