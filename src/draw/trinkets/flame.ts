import { Container } from "pixi.js"
import { FIRE_REACH, FIRE_STEPS, groundOfFire } from "@/src/sim/trinkets/flame"
import { spot } from "../glass/brush"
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
    colors: ["#ffcf3a"],
    light: 1.45,
    outer: 4,
    painted: {
      deep: "#e88a18",
      high: "#fffab0",
      relief: 0.6,
      strokes: [spot([-11, 0, -12, -16, 0, -42, 11, -16, 10, 0], "#4aa8ff")],
    },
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
      colors: ["#ffb52e"],
      light: 1.4,
      outer: 5,
      painted: {
        deep: "#e07018",
        high: "#fff6a0",
        relief: 0.6,
        strokes: [spot([-10, 21, -11, 7, 0, -10, 11, 7, 10, 21], "#4aa8ff")],
      },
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
