import { line, spot, ring } from "@/src/draw/glass/brush"
import type { Glass } from "@/src/draw/glass/paintPart"
import { soften } from "@/src/draw/glass/shapes"
import { DANGER } from "../danger/hot"
import { SCALE, type ShotView, shotGlass } from "./shotView"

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

/** An old boot, which is for luck. Its tongue hangs out. */
const boot: Glass = [
  {
    points: soften([
      -24, -32, -2, -34, 2, -8, 26, 2, 34, 14, 32, 24, -24, 24, -27, 0,
    ]), // prettier-ignore
    colors: ["#f07038", "#d8502c"],
    light: 1.3,
    outer: 5.5,
    cut: (_, y) => (y > 14 ? 1 : 0),
    inner: 3.5,
    painted: {
      deep: "#7a1c4a",
      high: "#ffe8b0",
      round: 11,
      strokes: [
        ...[-20, -10, 0].map((y) =>
          line([-6, y - 3, 3, y + 1], 3, { paint: "#fff0c0" }),
        ),
        line([-22, -24, -6, -26], 3),
        spot(ring(20, 8, 5).slice(0, 24), "#2c0c34"),
      ],
    },
  },
]

/** His good slipper, for the wedding: of white satin, with a bow. */
const slipper: Glass = [
  {
    points: soften([
      -34, -14, -20, -20, -8, -4, 12, -6, 32, 6, 36, 20, -6, 20, -20, 14, -24, 26,
      -34, 26,
    ]), // prettier-ignore
    colors: ["#fffaf0", "#d8d0f4"],
    light: 1.4,
    outer: 5.5,
    cut: (_, y) => (y > 10 ? 1 : 0),
    inner: 3.5,
    painted: {
      deep: "#6a5ab0",
      high: "#ffffff",
      round: 11,
      strokes: [
        spot([4, -4, 16, -12, 14, 4], "#ffc83c"),
        spot([4, -4, -6, -14, -8, 2], "#ffc83c"),
        spot(ring(4, -4, 4).slice(0, 24), "#e08a1c"),
      ],
    },
  },
]

export const roofShotGlass = [slate, boot, slipper]

export const roofShots = {
  boot(glow) {
    const view = shotGlass(boot, glow)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.24 * (Math.sign(shot.vx) || 1)
        view.scale.set(SCALE)
      },
    }
  },
  slipper(glow) {
    const view = shotGlass(slipper, glow)
    return {
      view,
      draw(shot, age) {
        // It sails where the boots tumble, and is to be known by that.
        view.rotation = Math.sin(age * 0.16) * 0.5 * (Math.sign(shot.vx) || 1)
        view.scale.set(SCALE * 1.25 * (shot.vx < 0 ? -1 : 1), SCALE * 1.25)
      },
    }
  },
  slate() {
    const view = shotGlass(slate, DANGER)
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
} satisfies Record<string, (glow: string) => ShotView>
