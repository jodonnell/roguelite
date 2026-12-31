import { CELL, cellAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const BELLOWS_WIDTH = 5 * CELL
export const BELLOWS_HEIGHT = 1.6 * CELL
/** Pressed flat it is so much lower. */
export const PRESSED = 0.9 * CELL
/** How long the gust blows, and how long it draws in air after that. */
export const BLOW_STEPS = 95
const FILL_STEPS = 50
const LIFT = 2.5
const FASTEST = 19
const LEAST_SPEED = 6

export const pressedOf = ({ state, steps }: Piece) => {
  if (state === "blows") return Math.min(1, steps / 6)
  if (state === "fills") return Math.max(0, 1 - steps / FILL_STEPS)
  return 0
}

const topOf = (piece: Piece) =>
  piece.y - BELLOWS_HEIGHT + PRESSED * pressedOf(piece)

/** How high the gust gets: up to the first stone over it. */
export const gustTop = ({ x, y }: Piece, run: Run) => {
  const { grid } = run.rooms[run.at]
  const column = Math.floor(x / CELL)
  let row = Math.floor((y - 1) / CELL)
  while (row > 0 && cellAt(grid, column, row) !== "solid") row -= 1
  return row * CELL
}

const blow = (piece: Piece, run: Run) => {
  if (piece.state !== "") return
  setState(piece, "blows")
  tell(run, piece, "blows")
}

/** The bellows of a great stove. Whoever comes down on them is blown up the flue. */
export const bellows: FurnitureKind = {
  ledges: (piece) => [
    {
      left: piece.x - BELLOWS_WIDTH / 2,
      right: piece.x + BELLOWS_WIDTH / 2,
      y: topOf(piece),
    },
  ],
  // It is no use to strike them, but to jump on them.
  asks: (piece) => {
    if (piece.state !== "") return []
    const { x } = piece
    const [half, top] = [BELLOWS_WIDTH / 2, topOf(piece)]
    return [{ left: x - half, right: x + half, top, bottom: top + CELL / 4 }]
  },
  landed(piece, run, speed) {
    if (speed >= LEAST_SPEED) blow(piece, run)
  },
  step(piece, run) {
    if (piece.state === "fills" && piece.steps >= FILL_STEPS)
      setState(piece, "")
    if (piece.state !== "blows") return
    if (piece.steps >= BLOW_STEPS) {
      setState(piece, "fills")
      return
    }
    const top = gustTop(piece, run)
    const { hero } = run
    const isIn = (body: Readonly<{ x: number; y: number }>) =>
      Math.abs(body.x - piece.x) < BELLOWS_WIDTH / 2 &&
      body.y > top &&
      body.y < piece.y
    // A plunge goes down through it.
    if (isIn(hero) && hero.move !== "plunge" && hero.move !== "dash") {
      hero.vy = Math.max(-FASTEST, hero.vy - LIFT)
      hero.isJumping = false
      hero.isGrounded = false
    }
    for (const foe of run.rooms[run.at].foes) {
      if (isIn(foe)) foe.vy = Math.max(-FASTEST / 2, foe.vy - LIFT / 2)
    }
  },
}
