import type { Ground } from "./ground"
import { warn } from "./ground"

/** How far it will rub. */
export const rubric = (): Ground => ({
  draw({ mood, moodSteps, x, y, aimX, facing, width }, scene) {
    if (mood !== "windup") return
    const half = (facing * width) / 2
    warn(scene, [x - half, aimX + half], () => y, moodSteps / 26)
  },
})
