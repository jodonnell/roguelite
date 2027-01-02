import { AIMED_STEPS, gavelkind as rules } from "@/src/sim/foes/gavelkind"
import { walkTo } from "@/src/sim/slopes"
import { type Ground, warn } from "./ground"

/** Where it will come down, once its verdict stands. */
export const gavelkind = (): Ground => ({
  draw({ mood, moodSteps, aimX, aimY }, scene) {
    const isFalling = mood === "strike"
    if (!isFalling && mood !== "windup") return
    const half = rules.width / 2
    const floor = (x: number) =>
      walkTo(scene.grid, { x: aimX, y: aimY }, x) ?? aimY
    const part = isFalling ? 1 : moodSteps / (2 * AIMED_STEPS)
    warn(scene, [aimX - half, aimX + half], floor, part)
  },
})
