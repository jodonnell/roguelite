import { line } from "../glass/brush"
import { Container } from "pixi.js"
import { FIRE_REACH, FIRE_STEPS, groundOfFire } from "@/src/sim/trinkets/flame"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { comeAndGo, type TrinketLook } from "./look"

/*
 * A foe's fire has a red glow. Once it is stolen it burns pale gold on a blue wick, so
 * that it is seen whom it will not hurt.
 */

const tongue: Glass = [
  {
    points: [
      -19, 0, -24, -20, -14, -42, -3, -58, 2, -84, 13, -54, 22, -34, 21, -12,
      15, 0,
    ],
    colors: ["#ffd23a", "#ffe88a"],
    light: 1.6,
    outer: 4,
    cut: (x, y) => (x * 2 < y / 4 + 12 ? 0 : 1),
    painted: { deep: "#f08a1c", high: "#ffee9a", depth: 0.7 },
  },
  {
    points: [-10, 0, -11, -16, 0, -40, 10, -16, 9, 0],
    colors: ["#aef4ff"],
    light: 1.8,
    outer: 2.6,
    painted: { deep: "#4aa8f0", high: "#ffffff", depth: 0.6 },
  },
]

/** How far each is from the middle, and how tall. */
const TONGUES = [
  { x: -0.86, tall: 0.44 },
  { x: 0.88, tall: 0.42 },
  { x: -0.52, tall: 0.72 },
  { x: 0.56, tall: 0.68 },
  { x: -0.18, tall: 0.94 },
  { x: 0.2, tall: 0.86 },
]
const SCALE = 0.86

export const flame: TrinketLook = {
  glass: [
    {
      points: [
        -17, 22, -24, 4, -13, -12, -6, -30, 6, -18, 9, -34, 22, -8, 22, 10, 15,
        24,
      ],
      colors: ["#ffbe3c"],
      light: 1.55,
      outer: 5,
      painted: {
        deep: "#e87a1a",
        high: "#ffe88a",
        depth: 0.7,
        strokes: [
          line([-14, 16, -15, 4, -7, -10, -5, -20], 2, { paint: "light" }),
          line([13, 14, 14, -4, 9, -20], 2, { paint: "light" }),
        ],
      },
    },
    {
      points: [-8, 22, -9, 8, 1, -8, 10, 8, 8, 22],
      colors: ["#aef4ff"],
      light: 1.8,
      outer: 3,
      painted: { deep: "#4aa8f0", high: "#ffffff", depth: 0.6 },
    },
  ],
  colors: ["#ffd45a", "#fff6c8", "#8ae8ff"],
  // Its tip is blown back.
  points: -Math.PI / 2,
  lies: {
    pictures: [tongue],
    create() {
      const tongues = TONGUES.map(({ x }) => {
        const halo = createHalo(tongue)
        halo.tint = "#ffe27a"
        halo.alpha = 0.32
        const one = new Container({
          children: [halo, createPart(tongue).view],
        })
        // The outermost is as far out as it burns.
        one.x = x * (FIRE_REACH - 12)
        return one
      })
      return {
        view: new Container({ children: tongues }),
        draw(fire, age, grid) {
          const big = comeAndGo(age, FIRE_STEPS, 9, 40)
          tongues.forEach((one, i) => {
            const flicker =
              Math.sin(age * 0.33 + i * 2.4) * 0.14 +
              Math.sin(age * 0.19 + i) * 0.08
            one.y = groundOfFire(grid, fire, fire.x + one.x) - fire.y
            // It spreads from its middle.
            const late = Math.min(1, Math.max(0, age / 5 - (5 - i) * 0.4))
            one.scale.set(
              SCALE * (0.75 + 0.25 * big - flicker * 0.5),
              Math.max(0.01, SCALE * (TONGUES[i].tall + flicker) * big * late),
            )
            one.skew.x = Math.sin(age * 0.13 + i * 1.7) * 0.12
          })
        },
      }
    },
  },
}
