import { Container } from "pixi.js"
import { FIRE_REACH, FIRE_STEPS, groundOfFire } from "@/src/sim/trinkets/flame"
import { FIRE_COLORS, GOLD_GLOW, goldFlame } from "../bag/fire"
import { spot } from "../glass/brush"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { comeAndGo, type TrinketLook } from "./look"

/* Stolen fire is the hero's: gold on a blue foot, as all of its fire is. */

/** How far each is from the middle, and how large. */
const TONGUES = [
  { x: -0.82, tall: 0.62 },
  { x: 0.86, tall: 0.56 },
  { x: 0.34, tall: 0.86 },
  { x: -0.24, tall: 1.08 },
]
const SCALE = 0.92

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
  colors: FIRE_COLORS,
  // Its tip is blown back.
  points: -Math.PI / 2,
  lies: {
    pictures: [goldFlame],
    create() {
      const tongues = TONGUES.map(({ x }) => {
        const halo = createHalo(goldFlame)
        halo.tint = GOLD_GLOW
        halo.alpha = 0.32
        const one = new Container({
          children: [halo, createPart(goldFlame).view],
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
            const late = Math.min(1, Math.max(0, age / 5 - (3 - i) * 0.6))
            one.scale.set(
              SCALE *
                (0.55 + 0.5 * TONGUES[i].tall) *
                (0.7 + 0.3 * big - flicker * 0.5),
              Math.max(0.01, SCALE * (TONGUES[i].tall + flicker) * big * late),
            )
            one.skew.x = Math.sin(age * 0.13 + i * 1.7) * 0.12
          })
        },
      }
    },
  },
}
