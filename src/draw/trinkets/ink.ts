import { Container } from "pixi.js"
import { DECOY_STEPS } from "@/src/sim/trinkets/ink"
import { HERO_EDGE } from "../clear"
import { line, spot } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { comeAndGo, type TrinketLook } from "./look"

const VIOLET = "#7444e8"
const WET = { deep: "#28106c", high: "#d0a8ff" }

/** The magpie as a blot: its hood, its collar and its feet, all in one. */
const double: Glass = [
  {
    points: [
      -46, 0, -60, -5, -36, -15, -28, -40, -50, -52, -38, -78, -52, -112, -40,
      -146, -62, -170, -22, -172, 14, -184, 46, -166, 58, -130, 48, -96, 52,
      -64, 32, -46, 36, -16, 62, -6, 44, 0,
    ],
    colors: [VIOLET],
    light: 1.2,
    outer: 6,
    painted: {
      ...WET,
      round: 34,
      strokes: [
        // Where the collar and the wings would be, it has only run.
        line([-50, -92, -24, -78, 4, -86, 28, -76, 50, -90], 4),
        line([36, -160, 46, -142, 44, -120], 5, { paint: "light" }),
        line([-32, -50, -20, -36, -26, -18], 3, { strength: 0.6 }),
      ],
    },
  },
  ...[8, 36].flatMap((x, i) =>
    lampEye(
      {
        x,
        y: -132,
        size: 10,
        color: "#ff8ae0",
        high: "#ffe0f8",
        inward: i ? -1 : 1,
        dark: "#180a40",
      },
      "sly",
    ),
  ),
  // It sticks out its tongue at whoever looks.
  {
    points: [14, -112, 30, -112, 29, -98, 22, -92, 15, -98],
    colors: ["#f088dc"],
    light: 1.3,
    outer: 3,
    painted: { deep: "#8a2a9c", high: "#ffe0ff", round: 6 },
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
      colors: [VIOLET],
      light: 1.25,
      outer: 5,
      painted: {
        ...WET,
        round: 20,
        strokes: [spot([9, -4, 16, 5, 16, 14, 11, 10, 9, 3], "#f4e8ff")],
      },
    },
  ],
  colors: ["#9a72ff", "#c8b0ff", "#6236d0"],
  points: -Math.PI / 2,
  lies: {
    pictures: [double],
    create() {
      const halo = createHalo(double)
      // Violet light would make it a foe.
      halo.tint = HERO_EDGE
      halo.alpha = 0.7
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
