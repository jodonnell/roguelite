import { spoon } from "../foes/notarantulaThings"
import { type ShotView, withHalo } from "./shotView"

export const willShotGlass = [spoon]

/** What the Notarantula hands out one by one. */
export const willShots = {
  spoon(glow) {
    const view = withHalo(spoon, glow)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.3 * (Math.sign(shot.vx) || 1)
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
