import { hold } from "../heroes/moves"
import { line, wash } from "../glass/brush"
import type { Shape } from "../glass/paintPart"
import { oval } from "../things/shapes"
import type { WeaponLook } from "./weapon"

const STEEL = { deep: "#1c3a78", high: "#f2ffff" }
const GOLD = { deep: "#8a3f2c", high: "#fff0a0" }
const LIGHT = ["#bdf4ff", "#ffffff", "#ffd45a"]

const prong = (side: 1 | -1): Shape => ({
  points: [
    46,
    side * 4,
    56,
    side * 20,
    70,
    side * 27,
    128,
    side * 27,
    133,
    side * 21,
    128,
    side * 14,
    76,
    side * 14,
    64,
    side * 4,
  ],
  colors: ["#6cc4e8"],
  isSharp: true,
  light: 1.3,
  outer: 4.5,
  painted: {
    ...STEEL,
    round: 7,
    strokes: [
      wash([72, side * 23, 100, side * 23, 126, side * 23], 4, 0.7, "light"),
      line([118, side * 27, 118, side * 14], 2.6, { strength: 0.7 }),
    ],
  },
})

/** It has one note, and it is the right one. */
export const tuningFork: WeaponLook = {
  glass: [
    {
      points: [-34, -6, 48, -7, 48, 7, -34, 6],
      colors: ["#4a94c8"],
      isSharp: true,
      light: 1.1,
      outer: 4.5,
      painted: {
        ...STEEL,
        round: 6,
        strokes: [-20, -6, 8].map((x) =>
          line([x - 3, -8, x + 3, 8], 3, { strength: 0.8 }),
        ),
      },
    },
    prong(-1),
    prong(1),
    {
      points: oval(46, 0, 14, 15, 12),
      colors: ["#f0b83c"],
      light: 1.2,
      outer: 4.5,
      painted: { ...GOLD, round: 9 },
    },
    {
      points: oval(-36, 0, 9, 9, 10),
      colors: ["#f0b83c"],
      outer: 4,
      painted: { ...GOLD, round: 6 },
    },
  ],
  length: 133,
  // Clear of the brim of the hat.
  carried: { standing: hold(50, -58, -0.35), moving: hold(46, -60, -0.3) },
  bladeLight: LIGHT,
  crafts: {
    chord({ x, y, force }, { ring, crack, glow, after, shakeBy }) {
      crack({ x, y }, { reach: 60 + force * 90, colors: LIGHT })
      glow({ x, y }, 90 + force * 90, "#bdf4ff")
      ring({ x, y }, 70 + force * 90, LIGHT, 16)
      after(5, () => ring({ x, y }, 50 + force * 60, LIGHT, 14))
      shakeBy(3 + force * 6)
    },
    hums({ x, y }, { ring, glint }) {
      ring({ x, y: y - 20 }, 84, LIGHT, 12)
      glint({ x, y: y - 70 }, 1.1)
    },
  },
}
