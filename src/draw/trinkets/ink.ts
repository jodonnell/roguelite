import { line } from "../glass/brush"
import { Container } from "pixi.js"
import { DECOY_STEPS } from "@/src/sim/trinkets/ink"
import { disc } from "../foes/pieces"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { comeAndGo, type TrinketLook } from "./look"

const INKY = { deep: "#26107c", high: "#d8c4ff" }
const VIOLET = ["#7a4af0", "#9a72ff", "#6236d0"]

/** The magpie as a blot: its hood, its collar and its feet, all in one. */
const double: Glass = [
  {
    points: [
      -46, 0, -60, -5, -36, -15, -28, -40, -50, -52, -38, -78, -52, -112, -40,
      -146, -62, -170, -22, -172, 14, -184, 46, -166, 58, -130, 48, -96, 52,
      -64, 32, -46, 36, -16, 62, -6, 44, 0,
    ],
    colors: VIOLET,
    light: 1.2,
    outer: 6,
    cut: (_, y) => (y < -98 ? 0 : 1),
    painted: {
      ...INKY,
      round: 24,
      strokes: [
        line([-30, -80, -8, -70, 18, -72, 40, -82], 2.6),
        line([-22, -64, 2, -56, 28, -62], 2.2),
        line([-30, -150, -36, -128, -28, -106], 5, {
          paint: "light",
          strength: 0.7,
        }),
      ],
    },
  },
  disc(8, -132, 10, 11, "#fff8ff", { light: 1.7, outer: 3 }),
  disc(36, -132, 10, 11, "#fff8ff", { light: 1.7, outer: 3 }),
  // It sticks out its tongue at whoever looks.
  {
    points: [14, -112, 30, -112, 29, -98, 22, -92, 15, -98],
    colors: ["#ff9ae8"],
    light: 1.3,
    outer: 3,
  },
]
const SCALE = 0.69
const DRIPS = 46

export const ink: TrinketLook = {
  glass: [
    {
      points: [
        0, -32, 9, -14, 21, 2, 22, 17, 11, 28, -8, 29, -21, 19, -21, 4, -9, -13,
      ],
      colors: VIOLET,
      light: 1.3,
      outer: 5,
      painted: {
        ...INKY,
        strokes: [line([14, 2, 16, 14, 8, 23], 2.4, { paint: "light" })],
      },
    },
    disc(-8, 10, 5, 7, "#f0e4ff", { light: 1.8, outer: 2 }),
  ],
  colors: ["#9a72ff", "#c8b0ff", "#6236d0"],
  points: -Math.PI / 2,
  lies: {
    pictures: [double],
    create() {
      const halo = createHalo(double)
      halo.tint = "#b89aff"
      halo.alpha = 0.45
      const view = new Container({ children: [halo, createPart(double).view] })
      return {
        view,
        draw(_, age) {
          // It shoots up, a little too far, and at the end it runs down.
          const up = Math.min(1, age / 12)
          const high = 1 + 2.9 * (up - 1) ** 3 + 1.9 * (up - 1) ** 2
          const left = comeAndGo(age, DECOY_STEPS, 1, DRIPS)
          const sway = Math.sin(age * 0.16)
          view.scale.set(
            SCALE * (1.25 - 0.25 * high + (1 - left) * 0.5 - sway * 0.02),
            Math.max(0.02, SCALE * high * left ** 0.7 * (1 + sway * 0.03)),
          )
          view.skew.x = sway * 0.07
        },
      }
    },
  },
}
