import { hold } from "../heroes/moves"
import { between, line, ring, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { box, oval } from "../things/shapes"
import { SMOKE, smokerScene } from "./scenes/smoker"
import type { WeaponLook } from "./weapon"

const TIN = { deep: "#2c2a62", high: "#dff4ff" }
const LEATHER = { deep: "#3c1434", high: "#e8a078" }
const BRASS = { deep: "#8a3f2c", high: "#fff0a0" }

const glass: Glass = [
  {
    // The bellows under her thumb, in folds.
    points: [
      -34, -16, -20, -24, -4, -20, 12, -25, 28, -20, 28, 20, 12, 25, -4, 20,
      -20, 24, -34, 16,
    ],
    colors: ["#a4523c"],
    isSharp: true,
    outer: 5,
    painted: {
      ...LEATHER,
      round: 10,
      strokes: between(
        [-22, -24, -18, 0, -22, 24],
        [18, -24, 22, 0, 18, 24],
        4,
        (at) => line(at, 3.4, { strength: 0.9 }),
      ),
    },
  },
  {
    // Its spout, like the lip of a jug.
    points: [84, -24, 108, -18, 126, -25, 133, -15, 131, 4, 118, 14, 84, 22],
    colors: ["#7c9cd0"],
    outer: 5,
    painted: {
      ...TIN,
      round: 11,
      strokes: [spot([122, -18, 131, -14, 129, 1, 119, 5], "#1c1440")],
    },
  },
  {
    points: box(28, -30, 62, 60),
    colors: ["#8fb0dc"],
    isSharp: true,
    light: 1.05,
    outer: 5.5,
    painted: {
      ...TIN,
      round: 16,
      strokes: [
        wash([36, -22, 58, -24, 82, -22], 6, 0.5, "light"),
        line([40, 29, 40, -29], 2.4, { strength: 0.6 }),
        line([80, 29, 80, -29], 2.4, { strength: 0.6 }),
      ],
    },
  },
  {
    points: box(26, -33, 9, 66),
    colors: ["#f0b83c"],
    outer: 4,
    painted: { ...BRASS, round: 5 },
  },
  {
    // One sees the heather glow in it.
    points: oval(60, 1, 17, 17, 12),
    colors: ["#ffb02a"],
    light: 1.8,
    outer: 4.5,
    painted: {
      deep: "#c8501c",
      high: "#fff6c0",
      round: 9,
      strokes: [
        line([44, 4, 60, -4, 76, 4], 3, { strength: 0.9 }),
        line([60, -16, 58, 0, 60, 17], 3, { strength: 0.9 }),
      ],
    },
  },
  {
    points: ring(60, 1, 4).slice(0, 24),
    colors: ["#fff6c0"],
    light: 2,
    outer: 0,
  },
]

/** A tin with a fire in it, and bellows to talk it into something. */
export const smoker: WeaponLook = {
  glass,
  length: 133,
  // Clear of the brim of the hat.
  carried: { standing: hold(50, -58, -0.35), moving: hold(46, -60, -0.3) },
  bladeLight: SMOKE,
  scene: smokerScene,
  crafts: {
    puffs({ x, y }, { ring: circle, burst }) {
      circle({ x, y }, 90, SMOKE, 14)
      burst(
        { x, y },
        { count: 7, colors: SMOKE, speed: 7, size: 22, gravity: -0.05 },
      )
    },
  },
}
