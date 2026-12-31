import { BOARDS_HEIGHT, BOARDS_WIDTH, riseOf } from "@/src/sim/foes/gavelkind"
import { walkTo } from "@/src/sim/slopes"
import { mix } from "../between"
import { STRIKING, WARNING } from "../foes/figure"
import { preloadHalos } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { preloadGlass } from "../glass/part"
import {
  type At,
  createBelongings,
  createDanger,
  type Ground,
  SCALE,
  warn,
} from "./ground"

const BOARD = BOARDS_WIDTH / SCALE / 4
const boards: Glass = [0, 1, 2, 3].map((i) => {
  const left = -BOARDS_WIDTH / SCALE / 2 + i * BOARD
  const high = -BOARDS_HEIGHT / SCALE + [14, 0, 6, 20][i]
  return {
    points: [
      left + 3,
      0,
      left + 3,
      high + 18,
      left + BOARD / 2,
      high,
      left + BOARD - 3,
      high + 14,
      left + BOARD - 3,
      0,
    ],
    colors: [["#c8803e", "#e09a50"][i % 2], "#a8642e"],
    isSharp: true,
    light: 1.05,
    cut: (_, y) => (y < high * 0.45 ? 0 : 1),
  }
})

/** The boards that fly up under whoever it finds guilty. */
export const gavelkind = (): Ground => {
  preloadGlass([boards])
  preloadHalos([boards])
  const all = createBelongings(() => createDanger(boards))
  return {
    view: all.view,
    keep: all.keep,
    draw(foe, scene) {
      const { grid, alpha } = scene
      const { mood, moodSteps, aimX, aimY } = foe
      const { view: risen, glow, halo } = all.of(foe, grid)
      const isComing = mood === "windup"
      risen.visible = isComing || mood === "strike"
      if (!risen.visible) return
      const before = riseOf({ ...foe, moodSteps: Math.max(0, moodSteps - 1) })
      // They rattle in the floor, harder and harder.
      const rattle = isComing
        ? 0.1 + 0.05 * Math.sin(moodSteps * 1.7) * Math.min(1, moodSteps / 20)
        : mix(before, riseOf(foe), alpha)
      risen.position.set(aimX, aimY + 2)
      risen.scale.set(SCALE, SCALE * Math.max(0.02, rattle))
      glow.alpha = isComing ? 0.6 : 0.9
      halo.tint = isComing ? WARNING : STRIKING
      if (!isComing) return
      const floor: At = (x) => walkTo(grid, { x: aimX, y: aimY }, x) ?? aimY
      const half = BOARDS_WIDTH / 2
      warn(scene, [aimX - half, aimX + half], floor, moodSteps / 24)
    },
  }
}
