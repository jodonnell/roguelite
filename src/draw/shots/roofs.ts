import { line, spot, ring } from "@/src/draw/glass/brush"
import type { Glass } from "@/src/draw/glass/paintPart"
import { DANGER, SCALE, type ShotView, withHalo } from "./shotView"

/** A slate that was nailed to a roof, until just now. */
const slate: Glass = [
  {
    points: [-26, -33, 24, -35, 28, 8, 2, 36, -27, 10],
    colors: ["#7a8cf0", "#5a66d0"],
    isSharp: true,
    light: 1.35,
    outer: 5.5,
    cut: (x, y) => (x > 2 - y * 0.15 ? 1 : 0),
    painted: {
      deep: "#2c1e78",
      high: "#e4ecff",
      round: 10,
      strokes: [
        // The hole of its nail, and moss from where the next one lay on it.
        spot(ring(-1, -23, 4.5, 4.5).slice(0, 24), "#1c1040"),
        line([-22, 2, -10, 5, 8, 1, 24, 4], 5, { paint: "#6ab890" }),
        line([-18, -24, -19, -6], 2.8, { paint: "light" }),
      ],
    },
  },
]

export const roofShotGlass = [slate]

export const roofShots = {
  slate() {
    const view = withHalo(slate, DANGER)
    return {
      view,
      draw(shot, age) {
        const waits = shot.waits ?? 0
        if (waits > 0) {
          // It rattles on its last nail, harder and harder.
          view.rotation = Math.sin(age * 1.5) * (0.08 + age * 0.012)
          view.scale.set(SCALE * Math.min(1, 0.4 + age / 8))
          return
        }
        view.rotation = age * 0.2 * (Math.sign(shot.vx) || 1)
        view.scale.set(SCALE)
      },
    }
  },
} satisfies Record<string, () => ShotView>
