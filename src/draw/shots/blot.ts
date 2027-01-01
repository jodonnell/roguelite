import { line, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { SCALE, shotGlass, type ShotView, turnAhead } from "./shotView"

/* Ink. */

/** Ink that flies to the right, with a tail behind it. */
export const blot: Glass = [
  {
    points: [
      28, 0, 20, -20, 0, -27, -20, -19, -52, -12, -30, -4, -62, 4, -28, 9, -40,
      20, -14, 21, 4, 27, 22, 18,
    ],
    colors: ["#6a38e0"],
    light: 1.25,
    painted: {
      deep: "#1e0c66",
      high: "#d0a8ff",
      round: 20,
      strokes: [
        // It is wet.
        spot([2, -18, 12, -17, 19, -8, 14, -8, 8, -12], "#fbf0ff"),
        line([-4, 14, -20, 7, -46, 5], 3, { paint: "light" }),
      ],
    },
  },
]

export const blotShotGlass = [blot]

export const blotShots = {
  blot(glow) {
    const view = shotGlass(blot, glow)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const wobble = Math.sin(age * 0.6) * 0.1
        view.scale.set(SCALE * (1 + wobble), SCALE * (1 - wobble))
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
