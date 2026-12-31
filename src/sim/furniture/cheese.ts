import { boxOf, type Direction, overlaps } from "@/src/sim/body"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { boardsAt, breakBoards } from "./boards"
import {
  type FurnitureKind,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

export const CHEESE_RADIUS = 1.9 * CELL
/** It only hurts where it is really in the way: a wheel has no corners. */
const HARD = 0.8 * CHEESE_RADIUS
/** It leans on what is left of the wedge for so long before it goes. */
export const LEANING_STEPS = 45
const PUSH = 0.16
const MOST_SPEED = 11
const LEAST_SPEED = 3
const GRAVITY = 1
const MOST_FALL = 24
const FOE_DAMAGE = 60
const HERO_DAMAGE = 14
/** So far it looks to each side for where it goes down. */
const LOOK = 8 * CELL

/** Which way it would roll: to where the ground is lower. */
export const wayOf = ({ homeX, homeY }: Piece, grid: Grid): Direction => {
  const from = { x: homeX, y: homeY }
  const left = walkTo(grid, from, homeX - LOOK) ?? -Infinity
  const right = walkTo(grid, from, homeX + LOOK) ?? -Infinity
  return left >= right ? -1 : 1
}

const rollOver = (piece: Piece, run: Run) => {
  const box = {
    left: piece.x - HARD,
    right: piece.x + HARD,
    top: piece.y - 2 * HARD,
    bottom: piece.y,
  }
  for (const foe of run.rooms[run.at].foes) {
    if (foe.stunSteps > 0 && foe.health <= 0) continue
    if (!overlaps(box, boxOf(foe))) continue
    hurtFoe(run, foe, FOE_DAMAGE, piece.vx < 0 ? -1 : 1)
  }
  if (overlaps(box, boxOf(run.hero)))
    hurtHero(run, HERO_DAMAGE, piece.x, { type: "piece", kind: piece.kind })
}

const lie = (piece: Piece, run: Run) => {
  piece.vx = 0
  piece.vy = 0
  setState(piece, "lies")
  tell(run, piece, "crash")
}

/** The ground under it, wherever it is now. */
const floorUnder = (grid: Grid, { x, y }: Piece) => {
  let row = Math.floor(y / CELL)
  while (
    row < grid.length &&
    cellAt(grid, Math.floor(x / CELL), row) !== "solid"
  )
    row += 1
  return row * CELL
}

/**
 * A wheel of cheese at the top of a hill, held by a wedge. Once that is knocked out it
 * leans, and then rolls down over all that is in its way, through any floor of boards.
 */
export const cheese: FurnitureKind = {
  ledges: ({ state, x, y }) => {
    if (state === "rolls" || state === "falls") return [NOWHERE]
    const half = 0.6 * CHEESE_RADIUS
    return [{ left: x - half, right: x + half, y: y - 2 * CHEESE_RADIUS }]
  },
  boxes(piece, run) {
    if (piece.state !== "") return []
    const way = wayOf(piece, run.rooms[run.at].grid)
    const wedge = piece.x + way * 0.95 * CHEESE_RADIUS
    return [
      {
        left: wedge - CELL / 2,
        right: wedge + CELL / 2,
        top: piece.y - CELL,
        bottom: piece.y,
      },
    ]
  },
  struck(piece, run) {
    setState(piece, "leans")
    tell(run, piece, "cut")
  },
  step(piece, run) {
    const { grid } = run.rooms[run.at]
    if (piece.state === "leans" && piece.steps >= LEANING_STEPS) {
      setState(piece, "rolls")
      piece.vx = wayOf(piece, grid) * LEAST_SPEED
      return
    }
    if (piece.state === "falls") {
      piece.vy = Math.min(MOST_FALL, piece.vy + GRAVITY)
      const floor = floorUnder(grid, piece)
      piece.y = Math.min(floor, piece.y + piece.vy)
      rollOver(piece, run)
      if (piece.y === floor) lie(piece, run)
      return
    }
    if (piece.state !== "rolls") return
    const way = Math.sign(piece.vx)
    const x = piece.x + piece.vx
    const edge = Math.floor((x + way * CHEESE_RADIUS) / CELL)
    const middle = Math.floor((piece.y - CHEESE_RADIUS) / CELL)
    if (cellAt(grid, edge, middle) === "solid") {
      lie(piece, run)
      return
    }
    const ground = walkTo(grid, piece, x)
    if (ground === null) {
      setState(piece, "falls")
      return
    }
    const fall = ground - piece.y
    const speed = Math.abs(piece.vx) + (fall > 0 ? PUSH : -PUSH / 8)
    piece.vx = way * Math.max(LEAST_SPEED, Math.min(MOST_SPEED, speed))
    piece.turn += piece.vx / CHEESE_RADIUS
    piece.x = x
    piece.y = ground
    rollOver(piece, run)
    const boards = boardsAt(run.rooms[run.at], x, piece.y)
    if (boards && Math.abs(x - boards.homeX) < CELL) {
      breakBoards(run, boards)
      piece.x = boards.homeX
      setState(piece, "falls")
    }
  },
}
