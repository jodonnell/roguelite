import type { Foe } from "./foes/foe"
import { SCREEN_COLUMNS, SCREEN_ROWS } from "./grid"
import type { Run } from "./state"

/** So far from the hero something is still seen for sure, in a large room. */
const ASIDE_IN_SIGHT = 780
const ABOVE_IN_SIGHT = 470
/** There is more to be seen over the hero than under it. */
const BELOW_IN_FULL = 330

/** Whether the hero sees what is there, wherever the camera is. */
export const isInSight = (
  { x, y }: Readonly<{ x: number; y: number }>,
  { hero, rooms, at }: Run,
): boolean => {
  const { grid } = rooms[at]
  return (
    (grid[0].length <= SCREEN_COLUMNS ||
      Math.abs(x - hero.x) <= ASIDE_IN_SIGHT) &&
    (grid.length <= SCREEN_ROWS || Math.abs(y - hero.y) <= ABOVE_IN_SIGHT)
  )
}

/** Whoever comes into sight looks for so long first: by then the camera has come too. */
export const LOOKS_STEPS = 30

/** To be called in every step, for each foe. */
export const lookAtHero = (foe: Foe, run: Run) => {
  foe.looks = isInSight(foe, run) ? Math.max(0, foe.looks - 1) : LOOKS_STEPS
}

/** Whether it has been in sight for a while, and so may wind up, or strike after that. */
export const hasLooked = ({ looks }: Foe): boolean => looks === 0

/** Whether all of what stands there is seen, down to its feet. */
export const isInFullSight = (
  place: Readonly<{ x: number; y: number }>,
  run: Run,
): boolean =>
  isInSight(place, run) &&
  (run.rooms[run.at].grid.length <= SCREEN_ROWS ||
    place.y - run.hero.y <= BELOW_IN_FULL)
