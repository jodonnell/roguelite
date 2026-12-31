import type { Box, Direction } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  isOn,
  type Ledge,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

/** One stands on its back, which is so long and so high. */
export const CANNON = { half: 1.5 * CELL, high: 1.9 * CELL }
/** Where its shot comes out, from its middle and its foot. */
const MUZZLE = { aside: 2 * CELL, high: 2.1 * CELL }
export const SHOT = 0.75 * CELL
export const FUSE_STEPS = 46
const LOAD_STEPS = 80
const LOB = { steps: 58, high: 5 * CELL }
/** Where it lands goes along with who it is meant for, by so much in each step. */
const FOLLOWS = 9
const FLIGHT = { steps: 124, high: 5 * CELL }
/** So far from where it lands it still hurts foes. */
const SPLASH = 2.4 * CELL
const DAMAGE = 60

/** A cannon looks into the room, from whichever side it is at. */
export const wayOf = ({ homeX }: Piece, { rooms, at }: Run): Direction =>
  homeX < (rooms[at].grid[0].length * CELL) / 2 ? 1 : -1

const isFlying = ({ state }: Piece) => state === "lobs" || state === "carries"

const backOf = ({ homeX, homeY }: Piece): Ledge => ({
  left: homeX - CANNON.half,
  right: homeX + CANNON.half,
  y: homeY - CANNON.high,
})

/** The nearest foe before it. */
const aimAt = (piece: Piece, run: Run) => {
  const way = wayOf(piece, run)
  const { foes, grid } = run.rooms[run.at]
  const [foe] = foes
    .filter(({ x }) => (x - piece.homeX) * way > 0)
    .sort((a, b) => (a.x - b.x) * way)
  // With nobody there, it is the middle of the yard that gets it.
  const middle = (grid[0].length * CELL) / 2
  return foe
    ? { x: foe.x, y: foe.y - foe.height / 2 }
    : { x: middle, y: (grid.length - 2) * CELL }
}

const fire = (piece: Piece, run: Run) => {
  const { hero } = run
  const way = wayOf(piece, run)
  const { pieces } = run.rooms[run.at]
  const other = pieces.find(
    ({ kind, id }) => kind === "cannon" && id !== piece.id,
  )
  const muzzle = {
    x: piece.homeX + way * MUZZLE.aside,
    y: piece.homeY - MUZZLE.high,
  }
  const takesHero = !!other && isOn(run, backOf(piece))
  if (takesHero) {
    setState(piece, "carries")
    Object.assign(piece, { x: hero.x, y: hero.y + SHOT })
    piece.vx = other.homeX + way * 2.6 * CELL
    piece.vy = other.homeY - SHOT
  } else {
    setState(piece, "lobs")
    Object.assign(piece, muzzle)
    const { x, y } = aimAt(piece, run)
    piece.vx = x
    piece.vy = y
  }
  piece.wasX = piece.spin = piece.x
  piece.wasY = piece.turn = piece.y
  tell(run, piece, takesHero ? "carries" : "fires", muzzle)
}

const land = (piece: Piece, run: Run) => {
  tell(run, piece, "lands")
  for (const foe of run.rooms[run.at].foes) {
    const far = Math.hypot(foe.x - piece.x, foe.y - foe.height / 2 - piece.y)
    if (far < SPLASH + foe.width / 2) {
      hurtFoe(run, foe, DAMAGE, foe.x < piece.x ? -1 : 1)
    }
  }
  setState(piece, "loads")
}

const fly = (piece: Piece, run: Run) => {
  if (piece.state === "lobs") {
    const { x, y } = aimAt(piece, run)
    piece.vx += Math.max(-FOLLOWS, Math.min(FOLLOWS, x - piece.vx))
    piece.vy += Math.max(-FOLLOWS, Math.min(FOLLOWS, y - piece.vy))
  }
  const { steps, high } = piece.state === "carries" ? FLIGHT : LOB
  const part = piece.steps / steps
  const { spin, turn, vx, vy } = piece
  piece.x = spin + (vx - spin) * part
  piece.y = turn + (vy - turn) * part - high * 4 * part * (1 - part)
  if (part >= 1) land(piece, run)
}

const boxes = (piece: Piece): Box[] => {
  const { left, right, y } = backOf(piece)
  return [{ left, right, top: y - 0.6 * CELL, bottom: piece.homeY }]
}

/**
 * A cannon that shoots puddings. It never misses a foe, and it takes whoever stands on
 * it over to the other cannon.
 *
 * `x` and `y` are where its shot is, `vx` and `vy` where that lands, and `spin` and
 * `turn` where it came from.
 */
export const cannon: FurnitureKind = {
  ledges(piece) {
    const { x, y, steps } = piece
    const shot = { left: x - SHOT, right: x + SHOT, y: y - SHOT }
    // The hero goes with the shot, and not with the cannon.
    const isLeaving = piece.state === "carries" && steps < LOAD_STEPS / 4
    return [
      isLeaving ? NOWHERE : backOf(piece),
      isFlying(piece) ? shot : NOWHERE,
    ]
  },
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    if (piece.state !== "") return
    setState(piece, "burns")
    tell(run, piece, "burns", { x: piece.homeX, y: piece.homeY - CANNON.high })
  },
  step(piece, run) {
    const { state, steps } = piece
    if (state === "burns" && steps >= FUSE_STEPS) fire(piece, run)
    else if (isFlying(piece)) fly(piece, run)
    else if (state === "loads" && steps >= LOAD_STEPS) {
      setState(piece, "")
      tell(run, piece, "loaded", { x: piece.homeX, y: piece.homeY })
    }
  },
}
