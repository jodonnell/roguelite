import { mix } from "../between"

/** It is out there at once, and comes back softly. It never goes past its place. */
const COMES_BACK = 0.8
/** While the blow stops the game it leans on the picture. */
const LEANS = 0.97
const LEAST = 0.15

type Place = Readonly<{ x: number; y: number }>
const NOWHERE: Place = { x: 0, y: 0 }

/** Shoves the picture once the way that a blow goes, and never shakes it. */
export const createKick = () => {
  let was = NOWHERE
  let now = NOWHERE
  return {
    give(x: number, y: number) {
      // Quick blows don't add up: the larger one counts.
      if (Math.hypot(x, y) < Math.hypot(now.x, now.y)) return
      now = was = { x, y }
    },
    step(isFrozen: boolean) {
      was = now
      const left = isFrozen ? LEANS : COMES_BACK
      const isOver = Math.hypot(now.x, now.y) < LEAST
      now = isOver ? NOWHERE : { x: now.x * left, y: now.y * left }
    },
    at: (alpha: number): Place => ({
      x: mix(was.x, now.x, alpha),
      y: mix(was.y, now.y, alpha),
    }),
  }
}
