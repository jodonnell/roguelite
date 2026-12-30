type Squash = Readonly<{
  /** Pulls it tall, or presses it flat if it is below zero. */
  hit: (by: number) => void
  step: () => void
  /** How tall it is now: 1 at rest. */
  scale: () => number
}>

const STIFFNESS = 0.22
const DAMPING = 0.72

/** A spring that a body is stretched and squashed by. */
export const createSquash = (): Squash => {
  let off = 0
  let speed = 0
  return {
    hit(by) {
      off = by
      speed = 0
    },
    step() {
      speed = (speed - off * STIFFNESS) * DAMPING
      off += speed
    },
    scale: () => 1 + off,
  }
}
