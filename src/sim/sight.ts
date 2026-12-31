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

/** Whether all of what stands there is seen, down to its feet. */
export const isInFullSight = (
  place: Readonly<{ x: number; y: number }>,
  run: Run,
): boolean =>
  isInSight(place, run) &&
  (run.rooms[run.at].grid.length <= SCREEN_ROWS ||
    place.y - run.hero.y <= BELOW_IN_FULL)
