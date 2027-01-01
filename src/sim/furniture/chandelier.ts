import { cosOf, sinOf } from "@/src/sim/angles"
import { boxOf, overlaps } from "@/src/sim/body"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { boardsAt, breakBoards } from "./boards"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** How wide its ring is, and how high it is with its candles below. */
export const CHANDELIER_WIDTH = 3.6 * CELL
const HEIGHT = 0.7 * CELL
/** The rope can be cut so far to each side of it. */
const ROPE_ASIDE = 14
const STIFFNESS = 0.0016
const DAMPING = 0.992
/** What a landing, a blow, and a foot at the rim do to it. */
const LANDING_PUSH = 0.012
const BLOW_PUSH = 0.01
const LEAN = 0.00035
/** Once it is cut it creaks for so long: time to get out from under it. */
const CREAK_STEPS = 34
const GRAVITY = 1.1
const MOST_SPEED = 26
const FOE_DAMAGE = 60
const HERO_DAMAGE = 12

type Place = Readonly<{ x: number; y: number }>

/** Where its rope is tied: the first stone over it. */
export const hookOf = ({ homeX, homeY }: Piece, grid: Grid): Place => {
  const column = Math.floor(homeX / CELL)
  let row = Math.floor((homeY - 1) / CELL)
  while (row > 0 && cellAt(grid, column, row) !== "solid") row -= 1
  return { x: homeX, y: (row + 1) * CELL }
}

const isUp = ({ state }: Piece) => state === "" || state === "creaks"

const ledgeOf = ({ x, y }: Piece) => ({
  left: x - CHANDELIER_WIDTH / 2,
  right: x + CHANDELIER_WIDTH / 2,
  y,
})

/**
 * A ring of candles on a rope. It swings under whoever stands on it. When its rope
 * is cut it creaks, then comes down on all that is below, and stays there.
 */
export const chandelier: FurnitureKind = {
  ledges: (piece) => [ledgeOf(piece)],
  boxes(piece, run) {
    if (piece.state !== "") return []
    const hook = hookOf(piece, run.rooms[run.at].grid)
    return [
      {
        left: Math.min(hook.x, piece.x) - ROPE_ASIDE,
        right: Math.max(hook.x, piece.x) + ROPE_ASIDE,
        top: hook.y,
        bottom: piece.y - CELL / 2,
      },
    ]
  },
  struck(piece, run, direction) {
    piece.spin -= direction * BLOW_PUSH
    setState(piece, "creaks")
    tell(run, piece, "cut", { x: piece.x, y: piece.y - CELL })
  },
  landed(piece, { hero }) {
    const aside = (hero.x - piece.x) / (CHANDELIER_WIDTH / 2)
    piece.spin -= aside * LANDING_PUSH
  },
  step(piece, run) {
    const { grid, foes } = run.rooms[run.at]
    const { hero } = run
    const { left, right, y } = ledgeOf(piece)
    if (isUp(piece)) {
      const hook = hookOf(piece, grid)
      const long = piece.homeY - hook.y
      const isOnIt =
        hero.isGrounded &&
        Math.abs(hero.y - y) < 1 &&
        hero.x > left &&
        hero.x < right
      if (isOnIt) {
        const aside = (hero.x - piece.x) / (CHANDELIER_WIDTH / 2)
        piece.spin -= aside * LEAN
      }
      piece.spin = (piece.spin - piece.turn * STIFFNESS) * DAMPING
      piece.turn += piece.spin
      piece.x = hook.x - sinOf(piece.turn) * long
      piece.y = hook.y + cosOf(piece.turn) * long
      if (piece.state === "creaks" && piece.steps >= CREAK_STEPS) {
        setState(piece, "falls")
        piece.vy = 0
      }
      return
    }
    if (piece.state !== "falls") return
    piece.vy = Math.min(MOST_SPEED, piece.vy + GRAVITY)
    piece.y += piece.vy
    piece.turn *= 0.8
    const column = Math.floor(piece.x / CELL)
    const row = Math.floor((piece.y + HEIGHT) / CELL)
    const under = { left, right, top: piece.y, bottom: piece.y + HEIGHT }
    for (const foe of foes) {
      if (!overlaps(under, boxOf(foe)) || foe.stunSteps > 0) continue
      hurtFoe(run, foe, FOE_DAMAGE, foe.x < piece.x ? -1 : 1)
    }
    if (hero.y > piece.y + 1 && overlaps(under, boxOf(hero))) {
      hurtHero(run, HERO_DAMAGE, piece.x, { piece: piece.kind })
    }
    if (cellAt(grid, column, row) !== "solid") return
    const boards = boardsAt(run.rooms[run.at], piece.x, piece.y + HEIGHT)
    if (boards) {
      // They slow it down, but no more than that.
      breakBoards(run, boards)
      piece.vy /= 2
      return
    }
    piece.y = row * CELL - HEIGHT
    piece.turn = 0
    piece.vy = 0
    setState(piece, "lies")
    tell(run, piece, "crash", { x: piece.x, y: row * CELL })
  },
}
