import { type Grid, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, flyBy, wayToHero } from "./foe"

const LOOKS_EVERY = 20

/** Whether there is no stone between its middle and that of the hero. */
export const hasClearWay = (foe: Foe, run: Run): boolean => {
  const { grid }: { grid: Grid } = run.rooms[run.at]
  const { x, y, distance } = wayToHero(foe, run)
  const middle = foe.y - foe.height / 2
  for (let far = LOOKS_EVERY; far < distance; far += LOOKS_EVERY) {
    const part = far / distance
    if (isStoneAt(grid, foe.x + x * part, middle + y * part)) return false
  }
  return true
}

/** Back to where it lives, and up and down there. */
export const flyHome = (
  foe: Foe,
  bob: number,
  speed: number,
  acceleration: number,
) => flyBy(foe, foe.homeX - foe.x, foe.homeY - foe.y + bob, speed, acceleration)
