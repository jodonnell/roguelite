import { CELL } from "@/src/sim/grid"
import { PLUNGE_SPEED } from "@/src/sim/hero"
import { type FurnitureKind, tell } from "./piece"

export const DRUM_WIDTH = 3.4 * CELL
export const DRUM_HEIGHT = 2 * CELL
const THROWS = 32
/** So far under its skin a blow meets it, so that a plunge lands on it first. */
const UNDER_SKIN = 45

/** A big drum on its side. Who plunges on it is thrown up to where no jump goes. */
export const drum: FurnitureKind = {
  ledges: ({ x, y }) => [
    {
      left: x - DRUM_WIDTH / 2,
      right: x + DRUM_WIDTH / 2,
      y: y - DRUM_HEIGHT,
    },
  ],
  boxes: ({ x, y }) => [
    {
      left: x - DRUM_WIDTH / 2,
      right: x + DRUM_WIDTH / 2,
      top: y - DRUM_HEIGHT + UNDER_SKIN,
      bottom: y,
    },
  ],
  struck: (piece, run) => tell(run, piece, "taps"),
  landed(piece, run, speed) {
    const { hero } = run
    if (speed < PLUNGE_SPEED) {
      tell(run, piece, "taps")
      return
    }
    hero.vy = -THROWS
    hero.isGrounded = false
    hero.isJumping = false
    hero.coyote = 0
    tell(run, piece, "booms", { x: hero.x, y: hero.y })
  },
}
