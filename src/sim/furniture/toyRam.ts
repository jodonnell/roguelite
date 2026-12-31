import { type Box, boxOf, type Direction, overlaps } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import {
  begin,
  crush,
  FELLS,
  isResting,
  READY_AFTER,
  spend,
  strikerAt,
} from "./fight"
import { type FurnitureKind, type Piece, setState } from "./piece"

/** From its middle to its horns, and up to them. */
export const RAM_HALF = 1.3 * CELL
export const RAM_HIGH = 2.2 * CELL
/** It lowers its head and scrapes for so long. */
export const SCRAPE_STEPS = 40
/** It draws back by so much before it goes. */
export const DRAWS_BACK = 26
const LEAST_SPEED = 5
const PUSH = 1.5
const MOST_SPEED = 21
const HERO_DAMAGE = 14
/** Its spring takes it no further than this. */
const FURTHEST = 13 * CELL
const STRIDE = 12
/** It lies on its nose for this part of its rest, and is home before the end of it. */
const DAZED_PART = 0.14
const HOME_PART = 0.9

/** Which way it goes, or went. */
export const wayOf = ({ spin }: Piece): Direction => (spin < 0 ? -1 : 1)

/** How far it would get: to a wall, an edge or a door, or to the end of its spring. */
export const farthest = (piece: Piece, grid: Grid, way: Direction): number => {
  const home = { x: piece.homeX, y: piece.homeY }
  let far = 0
  while (far < FURTHEST) {
    const front = home.x + way * (far + STRIDE + RAM_HALF)
    // Nor does it leave through an open door.
    if (front < 0 || front > grid[0].length * CELL) break
    if (walkTo(grid, home, front) === null) break
    far += STRIDE
  }
  return far
}

const boxAt = ({ x, y }: Piece): Box => ({
  left: x - RAM_HALF,
  right: x + RAM_HALF,
  top: y - RAM_HIGH,
  bottom: y,
})

const setOff = (piece: Piece, run: Run, way: Direction) => {
  if (piece.state !== "") return
  piece.spin = way
  begin(piece, run)
}

const charge = (piece: Piece, run: Run) => {
  const way = wayOf(piece)
  const { grid, foes } = run.rooms[run.at]
  const end = piece.homeX + way * farthest(piece, grid, way)
  piece.vx = way * Math.min(MOST_SPEED, Math.abs(piece.vx) + PUSH)
  const isThere = (end - piece.x - piece.vx) * way <= 0
  const x = isThere ? end : piece.x + piece.vx
  piece.y = walkTo(grid, { x: piece.homeX, y: piece.homeY }, x) ?? piece.y
  piece.x = x
  const box = boxAt(piece)
  for (const foe of foes) {
    if (overlaps(box, boxOf(foe))) crush(piece, run, foe, FELLS, way)
  }
  const { hero } = run
  // Whoever struck it is behind it.
  if ((hero.x - x) * way > 0 && overlaps(box, boxOf(hero))) {
    hurtHero(run, HERO_DAMAGE, x, { piece: piece.kind })
  }
  if (!isThere) return
  const front = x + way * (RAM_HALF + STRIDE)
  const isWall = isStoneAt(grid, front, piece.y - RAM_HIGH / 2)
  if (isWall)
    run.events.push({ type: "butted", x: front, y: piece.y - 50, way })
  piece.vx = 0
  piece.vy = x
  spend(piece, run)
}

/**
 * A wooden ram on wheels, with a spring in it. A blow sends it off to where that went,
 * over all that is in its way. Then it trundles back home, and its key winds it up.
 *
 * `vy` is where it has stopped, and `spin` which way it goes.
 */
export const toyRam: FurnitureKind = {
  boxes: (piece) => (piece.state === "" ? [boxAt(piece)] : []),
  struck: setOff,
  step(piece, run) {
    const { grid } = run.rooms[run.at]
    if (isResting(piece, run)) {
      const part = piece.steps / READY_AFTER
      const way = (part - DAZED_PART) / (HOME_PART - DAZED_PART)
      const x =
        piece.vy + (piece.homeX - piece.vy) * Math.max(0, Math.min(1, way))
      const home = { x: piece.homeX, y: piece.homeY }
      piece.y = walkTo(grid, home, x) ?? piece.y
      piece.x = x
      return
    }
    if (piece.state === "") {
      const foe = strikerAt(run, boxAt(piece))
      if (foe) setOff(piece, run, foe.vx < 0 ? -1 : 1)
    }
    if (piece.state === "warns" && piece.steps >= SCRAPE_STEPS) {
      setState(piece, "acts")
      piece.vx = wayOf(piece) * LEAST_SPEED
    }
    if (piece.state === "acts") charge(piece, run)
  },
}
