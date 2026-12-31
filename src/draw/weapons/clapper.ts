import { holdBoth, hold } from "../heroes/moves"
import type { Ease } from "../pose"
import { between, line, ring, spot, wash } from "../glass/brush"
import type { Shape } from "../glass/paintPart"
import { box, oval } from "../things/shapes"
import type { WeaponLook } from "./weapon"

const BRONZE = "#d07f30"
const BRONZE_DEEP = "#4a1c4e"
const GOLD = "#f0b83c"
const IRON = { deep: "#241050", high: "#b8a4f0" }

/** A ring of brass around its bar. */
const collar = (x: number, half: number): Shape => ({
  points: box(x, -half, 10, half * 2),
  colors: [GOLD],
  outer: 4,
  painted: { deep: "#8a3f2c", high: "#fff0a0", round: 6 },
})

/** Slow to set out, and then nothing stops it. */
const heave: Ease = (part) => 1 - (1 - part) ** 5

/** The tongue of a great bell: a bar with a ball on it. */
export const clapper: WeaponLook = {
  glass: [
    {
      points: oval(-24, 0, 15),
      colors: ["#5a3f9c"],
      painted: {
        ...IRON,
        round: 8,
        strokes: [spot(ring(-24, 0, 6).slice(0, 24), "#160a2c")],
      },
    },
    {
      // Forged by hand, and wound with leather where it is held.
      points: [
        -12, -7, 20, -7, 60, -8, 116, -13, 116, 13, 60, 8, 20, 7, -12, 7,
      ],
      colors: ["#5a3f9c"],
      isSharp: true,
      painted: {
        ...IRON,
        round: 9,
        grain: 0,
        strokes: [
          wash([14, 0, 60, 0], 16, 0.9, "#7a4434"),
          ...between(
            [18, -9, 24, 0, 22, 9],
            [54, -10, 60, 0, 58, 10],
            5,
            (at) => line(at, 2.6, { strength: 0.8 }),
          ),
        ],
      },
    },
    collar(4, 11),
    collar(64, 13),
    {
      points: [160, -15, 182, -11, 190, 0, 182, 11, 160, 15],
      colors: [GOLD],
      painted: { deep: "#8a3f2c", high: "#fff0a0", round: 10 },
    },
    {
      points: oval(132, 0, 38, 36, 12),
      colors: [BRONZE],
      light: 1.08,
      outer: 6,
      painted: {
        deep: BRONZE_DEEP,
        high: "#ffd884",
        round: 34,
        hatch: 0.14,
        strokes: [
          // Two lines around it, and where it has struck the bell for years.
          line([112, -40, 119, 0, 112, 40], 3, { width: [3] }),
          line([121, -40, 128, 0, 121, 40], 2.2, { width: [2.2] }),
          wash([154, -14, 159, 0, 154, 14], 11, 0.5, "light"),
          line([146, -20, 152, -12, 150, -5], 2, { paint: "light" }),
        ],
      },
    },
  ],
  length: 184,
  bladeLight: ["#ffe2a8", "#ffb45e", "#c9a6ff"],
  swings: [
    {
      windup: {
        lean: -0.16,
        tall: 1.03,
        bodyTurn: -0.14,
        helmTurn: -0.04,
        ...holdBoth(-14, -112, -2.75),
      },
      cuts: [
        {
          lean: 0.17,
          tall: 0.88,
          bodyX: 14,
          bodyY: 4,
          bodyTurn: 0.12,
          ...hold(66, -62, -0.1),
          farHandX: 48,
          farHandY: -60,
        },
      ],
      ease: heave,
    },
  ],
}
