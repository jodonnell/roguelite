import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, tell } from "./piece"

export const JELLY_WIDTH = 7 * CELL
export const JELLY_HEIGHT = 3 * CELL
/** Slower than this one can come to rest on it. */
const LEAST_SPEED = 9
const LEAST_THROW = 13
const THROW_PART = 0.76
const PRESS = 0.012

/** A jelly for a giant. It throws up whoever comes down on it. Down held, one stays. */
export const jelly: FurnitureKind = {
  ledges: ({ x, y }) => [
    {
      left: x - JELLY_WIDTH / 2,
      right: x + JELLY_WIDTH / 2,
      y: y - JELLY_HEIGHT,
    },
  ],
  boxes: ({ x, y }) => [
    {
      left: x - JELLY_WIDTH / 2 + CELL / 2,
      right: x + JELLY_WIDTH / 2 - CELL / 2,
      top: y - JELLY_HEIGHT + CELL / 2,
      bottom: y,
    },
  ],
  /** Its top. */
  asks: ({ x, y }) => {
    const [half, top] = [JELLY_WIDTH / 2 - CELL / 2, y - JELLY_HEIGHT]
    return [{ left: x - half, right: x + half, top, bottom: top + CELL }]
  },
  // It only wobbles. `turn` is how much higher than at rest it is.
  struck(piece, run) {
    piece.spin += 0.03
    tell(run, piece, "wobbles")
  },
  landed(piece, run, speed) {
    const { hero } = run
    piece.spin -= speed * PRESS
    if (speed < LEAST_SPEED || (hero.held.down && speed < 26)) return
    hero.vy = -(LEAST_THROW + speed * THROW_PART)
    hero.isGrounded = false
    hero.isJumping = false
    hero.coyote = 0
    tell(run, piece, "boings", { x: hero.x, y: hero.y })
  },
  step(piece) {
    piece.spin = (piece.spin - piece.turn * 0.11) * 0.93
    piece.turn += piece.spin
  },
}
