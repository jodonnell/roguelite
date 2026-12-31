import { smoothFrom } from "@/src/draw/between"

/*
 * When a room is won, light bursts in through its window, and the beams sweep
 * through the room and back to their place.
 */

/** The light swells until here, and then goes down to what it stays at. */
const SWELL_STEPS = 16
/** How far aside the sun goes, and how much brighter its beams get. */
const ASIDE = 1000
const GAIN = 1.7

export const createBurst = () => {
  let steps = 1
  let age = steps
  let big = 0
  let side = 1
  return {
    /** `size` is 1 for a room full of foes. */
    start(size: number, to: number, lasts: number) {
      age = 0
      steps = lasts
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
        smoothFrom(0, SWELL_STEPS, age) *
        (1 - smoothFrom(SWELL_STEPS, steps, age)),
    /** How far the sun is from its place. */
    aside: () =>
      Math.round(
        side * big * ASIDE * Math.sin(Math.PI * smoothFrom(0, steps, age)),
      ),
  }
}
