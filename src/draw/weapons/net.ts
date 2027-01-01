import { line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { oval } from "../things/shapes"
import type { WeaponLook } from "./weapon"

const ROPE = { deep: "#3a2c7c", high: "#f4ecff" }
const WOOD = { deep: "#5a2340", high: "#ffc98a" }
const WATER = ["#e8fbff", "#9fe4f0", "#5fb8e0"]
/** The middle of its ring. */
const AT = 158

/** Water still runs out of it, and something small has stayed in there. */
const glass: Glass = [
  {
    // The bag, which trails behind the ring.
    points: [
      122, -28, 158, -44, 192, -26, 190, 10, 172, 46, 148, 62, 130, 44, 120, 12,
    ],
    colors: ["#8fc4e8"],
    light: 1.1,
    outer: 5,
    painted: {
      ...ROPE,
      round: 16,
      depth: 0.4,
      strokes: [
        line([128, -22, 146, 14, 150, 58], 3, { strength: 0.85 }),
        line([146, -34, 160, 8, 152, 58], 3, { strength: 0.85 }),
        line([170, -36, 176, 8, 156, 56], 3, { strength: 0.85 }),
        line([124, -6, 156, 6, 190, -6], 3, { strength: 0.85 }),
        line([124, 18, 154, 28, 182, 20], 3, { strength: 0.85 }),
        wash([134, -12, 138, 20, 148, 44], 7, 0.5, "light"),
      ],
    },
  },
  {
    // A small star of the moat, which likes it there.
    points: [
      154, 20, 160, 32, 173, 33, 163, 42, 167, 54, 155, 47, 144, 54, 147, 41,
      137, 33, 150, 32,
    ],
    colors: ["#ffcf6a"],
    light: 1.3,
    outer: 3.5,
    painted: { deep: "#c06a3a", high: "#fff6c8", round: 6 },
  },
  {
    points: [-52, -6, 20, -8, 124, -6, 124, 6, 20, 8, -52, 6],
    colors: ["#b8743c"],
    painted: {
      ...WOOD,
      round: 7,
      strokes: [
        line([-44, -1, 20, -2, 116, 0], 2.4, { strength: 0.6 }),
        line([2, -7, 2, 7], 3),
        line([12, -7, 12, 7], 3),
      ],
    },
  },
  {
    // The ring itself, seen from the side.
    points: oval(AT, -20, 40, 15, 18),
    colors: ["#e0a04c"],
    light: 1.2,
    outer: 5.5,
    painted: {
      deep: "#6a2a48",
      high: "#fff0b0",
      round: 7,
      strokes: [
        spot(oval(AT, -20, 27, 7, 14), "#2a2468", { soft: 1 }),
        wash([130, -28, 156, -33, 182, -28], 4, 0.7, "light"),
      ],
    },
  },
  {
    points: [112, -13, 130, -20, 132, -4, 126, 10, 112, 10],
    colors: ["#5f7fd0"],
    isSharp: true,
    outer: 4,
    painted: { deep: "#1c1a5c", high: "#b8d4ff", round: 6 },
  },
]

/** For whatever the moat has in it, and for those who stand at it. */
export const net: WeaponLook = {
  glass,
  length: 196,
  bladeLight: WATER,
  isInFront: true,
  crafts: {
    caught({ x, y }, { ring, burst }) {
      ring({ x, y }, 74, WATER, 13)
      burst({ x, y }, { count: 7, colors: WATER, speed: 7, vy: -6, size: 18 })
    },
    slung({ x, y, force }, { crack, burst, shakeBy }, { hero }) {
      const at = { x: x + hero.facing * 40, y: y - 40 }
      crack(at, { reach: 60 + force * 50, colors: WATER })
      burst(at, {
        count: 6 + Math.round(force * 8),
        colors: WATER,
        speed: 9,
        vy: -4,
        size: 20,
      })
      shakeBy(3 + force * 6)
    },
  },
}
