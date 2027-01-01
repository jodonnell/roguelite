import { sinOf } from "@/src/sim/angles"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import { type FurnitureKind, type Ledge, NOWHERE, type Piece } from "./piece"

export const RING = { width: 156, height: 44 }
const RINGS = 3
const EVERY = 130
/** So long a ring lasts, and so fast it rises. */
export const RING_STEPS = 318
const RISES_BY = 1.72
const DRIFTS_BY = 0.9
/** A ring holds nobody before it has come out. */
const COMES_STEPS = 14

/** Where each of its rings is, and for how many steps it has been there. */
export const ringsOf = ({ x, y, steps }: Piece) => {
  const way = x < SCREEN_WIDTH / 2 ? 1 : -1
  return Array.from({ length: RINGS }, (_, i) => {
    const age = (steps + i * EVERY) % (RINGS * EVERY)
    return {
      age,
      x: x + way * age * DRIFTS_BY + sinOf(age / 46) * 22,
      y: y - 6 - age * RISES_BY,
    }
  })
}

/** A chimney that blows rings. They are soft, and hold whoever sits down on one. */
export const smokingChimney: FurnitureKind = {
  ledges: (piece): Ledge[] =>
    ringsOf(piece).map(({ age, x, y }) =>
      age < COMES_STEPS || age > RING_STEPS
        ? NOWHERE
        : { left: x - RING.width / 2, right: x + RING.width / 2, y },
    ),
}
