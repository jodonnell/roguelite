import { alongLines, line, ring, spot, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { hold } from "../heroes/moves"
import type { WeaponLook } from "./weapon"
import { snap } from "./swings"

const PLUM = { deep: "#34144e", high: "#f0b0c8" }
const CREAM = { deep: "#8a5a88", high: "#fff6d0" }
const TEAL = { deep: "#143a6e", high: "#b4f8ec" }
/** Each piece that it grows by is of another cloth. */
const PIECES = [
  { color: "#2f9a94", painted: TEAL },
  { color: "#e8c890", painted: CREAM },
] as const
const PIECE = 51
const SHORTEST = 116

const leg = (x: number): Shape => ({
  points: [x - 8, 8, x + 8, 8, x + 9, 26, x + 17, 32, x + 12, 38, x - 7, 38],
  colors: ["#a86484"],
  outer: 4,
  painted: { ...PLUM, round: 7 },
})

/** So many pieces longer than it was sewn. */
const dog = (size: number): Glass => {
  const more = size * PIECE
  const neck = 54 + more
  return [
    {
      // Its tail, by which it is held.
      points: [-34, -13, -22, -15, 2, -7, 24, -14, 24, 8, 0, 7, -24, -5],
      colors: ["#8c4a78"],
      painted: { ...PLUM, round: 8 },
    },
    leg(26),
    leg(neck - 6),
    ...Array.from({ length: size }, (_, i): Shape => {
      const x = 32 + i * PIECE
      const { color, painted } = PIECES[i % 2]
      return {
        points: [
          x - 5,
          -17,
          x + 26,
          -19,
          x + PIECE + 5,
          -17,
          x + PIECE + 5,
          17,
          x + 26,
          19,
          x - 5,
          17,
        ],
        colors: [color],
        light: 1.05,
        painted: {
          ...painted,
          round: 15,
          strokes: [
            // It is patched on with large stitches.
            line([x + 1, -13, x + 7, -12], 3, { width: [3] }),
            line([x + 1, 0, x + 7, 0], 3, { width: [3] }),
            line([x + 1, 12, x + 7, 12], 3, { width: [3] }),
            wash([x + 8, 12, x + 40, 12], 8, 0.4),
          ],
        },
      }
    }),
    {
      points: [18, -15, 34, -19, 38, 0, 34, 19, 18, 15, 12, 0],
      colors: ["#8c4a78"],
      painted: { ...PLUM, round: 14 },
    },
    {
      points: [
        neck - 18,
        -16,
        neck + 6,
        -22,
        neck + 14,
        6,
        neck,
        20,
        neck - 18,
        17,
      ],
      colors: ["#8c4a78"],
      painted: { ...PLUM, round: 15 },
    },
    {
      // Its head, and the long nose that finds everything.
      points: [
        neck - 6,
        -16,
        neck + 8,
        -30,
        neck + 26,
        -28,
        neck + 42,
        -12,
        neck + 60,
        -7,
        neck + 62,
        6,
        neck + 40,
        13,
        neck + 14,
        14,
        neck - 4,
        4,
      ],
      colors: ["#8c4a78", "#e8c890"],
      light: 1.08,
      outer: 6,
      inner: 2.6,
      cut: alongLines([neck + 10, 16, neck + 32, 0, neck + 66, -4]),
      painted: {
        ...PLUM,
        high: "#ffd0c0",
        round: 14,
        strokes: [line([neck + 34, 7, neck + 46, 5, neck + 58, 2], 2.6)],
      },
    },
    {
      points: ring(neck + 59, -5, 7, 6).slice(0, 24),
      colors: ["#2c1848"],
      outer: 3,
      painted: {
        deep: "#120828",
        high: "#a090e0",
        strokes: [spot(ring(neck + 60, -7, 2).slice(0, 24), "#fff6e0")],
      },
    },
    {
      points: [
        neck - 2,
        -26,
        neck + 9,
        -27,
        neck + 13,
        -8,
        neck + 6,
        12,
        neck - 9,
        14,
        neck - 13,
        0,
      ],
      colors: ["#6a3468"],
      outer: 4,
      painted: { ...PLUM, round: 9 },
    },
    ...lampEye(
      {
        x: neck + 24,
        y: -15,
        size: 6,
        color: "#ffd060",
        high: "#fffbe0",
        inward: 1,
        dark: "#1c0a30",
      },
      size === SIZES - 1 ? "tired" : "calm",
    ),
  ]
}
const SIZES = 5
const dogs = Array.from({ length: SIZES }, (_, size) => ({
  glass: dog(size),
  length: SHORTEST + size * PIECE,
}))
const CLOTH = ["#f0b0c8", "#b4f8ec", "#fff6d0"]

/** It kept the draught out at a door. Nobody has ever fed it. */
export const dachshund: WeaponLook = {
  ...dogs[0],
  stages: {
    of: ({ hero: { craft } }) => (craft?.of === "dachshund" ? craft.size : 0),
    all: dogs,
  },
  bladeLight: ["#ffd0dc", "#f0a0c0", "#b4f8ec"],
  isInFront: true,
  swings: [
    {
      windup: {
        lean: -0.13,
        bodyTurn: -0.14,
        ...hold(-24, -88, -2.6),
        farHandX: 34,
        farHandY: -80,
      },
      cuts: [
        {
          lean: 0.15,
          bodyX: 12,
          bodyTurn: 0.1,
          ...hold(68, -68, -0.02),
          farHandX: -50,
          farHandY: -76,
        },
      ],
      ease: snap,
    },
  ],
  carried: {
    // It is long for its age, and so it looks up at everybody.
    standing: hold(34, -46, -0.72),
    moving: hold(28, -56, -0.4),
  },
  crafts: {
    grows({ x, y, force }, { burst, ring: open, say }) {
      open({ x, y }, 60 + force * 50, CLOTH, 16)
      burst({ x, y }, { count: 8, colors: CLOTH, speed: 7, vy: -3, size: 20 })
      say("yum", { x, y: y - 60 }, { color: "#ffe0a0" })
    },
    full({ x, y }, { burst, ring: open, glow, say, shakeBy }) {
      open({ x, y }, 150, CLOTH, 22)
      glow({ x, y }, 190, "#ffd8a0")
      burst({ x, y }, { count: 16, colors: CLOTH, speed: 10, vy: -4, size: 26 })
      say("burp!", { x, y: y - 70 }, { color: "#ffe0a0" })
      shakeBy(6)
    },
    gulp({ x, y }, { ring: open, burst }) {
      open({ x, y }, 54, CLOTH, 12)
      burst({ x, y }, { count: 5, colors: CLOTH, speed: 4, size: 14 })
    },
    fright({ x, y }, { burst }) {
      burst({ x, y }, { count: 12, colors: CLOTH, speed: 8, vy: -4, size: 22 })
    },
    hungry({ x, y }, { burst }) {
      burst({ x, y }, { count: 5, colors: CLOTH, speed: 3, size: 15 })
    },
  },
}
