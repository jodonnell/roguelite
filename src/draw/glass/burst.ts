/*
 * When a room is won, light bursts in through its window, and the beams sweep
 * through the room and back to their place.
 */

const STEPS = 110
/** The light swells until here, and then goes down to what it stays at. */
const SWELL_STEPS = 16
/** How far aside the sun goes, and how much brighter its beams get. */
const ASIDE = 1000
const GAIN = 1.7

const smooth = (from: number, to: number, value: number) => {
  const part = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return part * part * (3 - 2 * part)
}

export const createBurst = () => {
  let age = STEPS
  let steps = STEPS
  let big = 0
  let side = 1
  return {
    /** `size` is 1 for a room full of foes, and `lasts` 1 for the usual time. */
    start(size: number, to: number, lasts = 1) {
      age = 0
      steps = STEPS * lasts
      big = size
      side = to
    },
    stop() {
      age = steps
    },
    step() {
      age = Math.min(steps, age + 1)
    },
    /** How bright beams are now. Usually it is 1. */
    gain: () =>
      1 +
      GAIN *
        big *
        smooth(0, SWELL_STEPS, age) *
        (1 - smooth(SWELL_STEPS, steps, age)),
    /** How far the sun is from its place. */
    aside: () =>
      Math.round(
        side * big * ASIDE * Math.sin(Math.PI * smooth(0, steps, age)),
      ),
  }
}
