import { line, spot } from "../glass/brush"
import { hold } from "../heroes/moves"
import { box, oval } from "../things/shapes"
import { windupKeyScene } from "./scenes/windupKey"
import { wingsAt } from "./scenes/windupKeyGlass"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const BRASS = { deep: "#7a3048", high: "#fff0a0" }
const LIGHT = ["#e8fbff", "#7accf4", "#ffd87a"]
const SPARKS = ["#ffd87a", "#fff0c0", "#7accf4"]
/** Where its wings are. */
const WINGS = 132

/** For a toy as large as a house. Nobody has found that yet. */
export const windupKey: WeaponLook = {
  glass: [
    {
      points: box(-34, -8, 166, 16),
      colors: ["#e0a038"],
      isSharp: true,
      light: 1.08,
      painted: {
        ...BRASS,
        round: 8,
        grain: 0,
        strokes: [
          line([20, -3, 60, -4, 100, -3], 3, { paint: "light", width: [3] }),
        ],
      },
    },
    {
      // The square end, which goes into the toy.
      points: box(-44, -13, 22, 26),
      colors: ["#c07a34"],
      isSharp: true,
      outer: 4.5,
      painted: {
        ...BRASS,
        round: 7,
        strokes: [spot(oval(-33, 0, 4), "#3a1838")],
      },
    },
    {
      points: box(90, -13, 12, 26),
      colors: ["#c07a34"],
      isSharp: true,
      outer: 4,
      painted: { ...BRASS, round: 6 },
    },
    ...wingsAt(WINGS),
  ],
  length: 158,
  bladeLight: LIGHT,
  isInFront: true,
  swings: [
    {
      windup: {
        lean: -0.11,
        tall: 1.03,
        bodyTurn: -0.12,
        ...hold(-10, -100, -2.6),
        farHandX: 34,
        farHandY: -84,
      },
      cuts: [
        {
          lean: 0.13,
          tall: 0.96,
          bodyX: 12,
          bodyTurn: 0.08,
          ...hold(62, -68, 0),
          farHandX: -52,
          farHandY: -78,
        },
      ],
      ease: snap,
    },
    {
      // And back, as one turns a key.
      windup: {
        lean: -0.06,
        tall: 0.94,
        bodyY: 6,
        bodyTurn: -0.08,
        ...hold(-32, -56, -3.5),
        farHandX: 34,
        farHandY: -84,
      },
      cuts: [
        {
          lean: 0.07,
          tall: 1.04,
          bodyX: 14,
          ...hold(64, -76, -0.12 - Math.PI * 2),
          farHandX: -50,
          farHandY: -60,
        },
      ],
      ease: snap,
    },
  ],
  scene: windupKeyScene,
  crafts: {
    sticks({ x, y }, { ring, glint }) {
      ring({ x, y }, 56, LIGHT, 11)
      glint({ x, y: y - 20 }, 1)
    },
    winds({ x, y, force }, { ring, burst }) {
      ring({ x, y }, 50 + force * 50, LIGHT, 11)
      const count = 2 + Math.round(force * 4)
      burst({ x, y }, { count, colors: SPARKS, speed: 6, vy: -3, size: 14 })
    },
    tight({ x, y }, { ring, glow, glint, say }) {
      ring({ x, y }, 110, LIGHT, 16)
      glow({ x, y }, 150, "#7accf4")
      glint({ x, y: y - 30 }, 1.6)
      say("wound up!", { x, y: y - 125 }, { color: "#c8f4ff" })
    },
    lets({ x, y, force }, { ring, burst, dust, shakeBy }) {
      ring({ x, y }, 70 + force * 60, LIGHT, 13)
      burst(
        { x, y },
        { count: 6, colors: SPARKS, speed: 8 + force * 4, vy: -4, size: 18 },
      )
      dust({ x, y: y + 30 }, { count: 5, speed: 6 })
      shakeBy(3 + force * 3)
    },
    bump({ x, y, force }, { crack, burst, shakeBy }) {
      crack({ x, y }, { reach: 80 + force * 50, colors: LIGHT })
      burst({ x, y }, { count: 8, colors: SPARKS, speed: 10, size: 20 })
      shakeBy(5 + force * 5)
    },
    bonk({ x, y, force }, { crack, ring, burst, shakeBy }) {
      crack({ x, y }, { reach: 70 + force * 60, colors: SPARKS })
      ring({ x, y }, 80 + force * 60, LIGHT, 14)
      const count = 6 + Math.round(force * 8)
      burst({ x, y }, { count, colors: SPARKS, speed: 10, vy: -5, size: 20 })
      shakeBy(4 + force * 6)
    },
  },
}
