import type { Foe } from "@/src/sim/foes/foe"
import { FOE_GRAVITY } from "@/src/sim/foes/foe"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import { type Ground, warn } from "./ground"

/** Where the floor is that it will come down on, if it goes on like this. */
const landingOf = ({ y, vy, aimX }: Foe, grid: Grid): number | null => {
  const top = vy < 0 ? y - vy ** 2 / (2 * FOE_GRAVITY) : y
  const column = Math.floor(aimX / CELL)
  let row = Math.max(0, Math.ceil(top / CELL))
  // It may have a ceiling over it.
  while (row < grid.length && cellAt(grid, column, row) === "solid") row += 1
  for (; row < grid.length; row += 1) {
    if (cellAt(grid, column, row) !== "empty") return row * CELL
  }
  return null
}

/** Where it comes down glows, as soon as it has left the floor. */
export const yolkel = (): Ground => ({
  draw(foe, scene) {
    if (foe.mood !== "strike" || foe.moodSteps < 2) return
    const floor = landingOf(foe, scene.grid)
    if (floor === null) return
    const half = foe.width / 2 + 6
    const at = (x: number) =>
      walkTo(scene.grid, { x: foe.aimX, y: floor }, x) ?? floor
    warn(scene, [foe.aimX - half, foe.aimX + half], at, foe.moodSteps / 24)
  },
})
