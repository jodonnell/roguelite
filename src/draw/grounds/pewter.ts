import { TUMBLE } from "@/src/sim/foes/pewter"
import { walkTo } from "@/src/sim/slopes"
import { type At, type Ground, warn } from "./ground"

/** Where it will come down. */
export const pewter = (): Ground => ({
  draw({ mood, x, y, facing, width, moodSteps }, scene) {
    if (mood !== "windup") return
    const from = x + (facing * width) / 2
    const floor: At = (at) => walkTo(scene.grid, { x, y }, at) ?? y
    warn(scene, [from, from + facing * TUMBLE], floor, moodSteps / 30)
  },
})
