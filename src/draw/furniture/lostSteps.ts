import { Container } from "pixi.js"
import { faceOf } from "@/src/sim/furniture/lostSteps"
import { clamp01 } from "../between"
import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { GILT, MILK } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const WET = { deep: "#4a7cb8", high: "#ffffff", round: 4 }
/** Of a bare foot, that goes to the right. They would be pebbles without the toes. */
const print: Glass = [
  {
    points: [
      -24, 1, -20, -5, -10, -6, 2, -4, 12, -8, 20, -6, 22, 1, 18, 7, 8, 8, -4,
      5, -18, 7,
    ],
    colors: ["#bfeaf4", "#9cd4ec"],
    light: 1.15,
    outer: 3,
    painted: WET,
  },
  ...[
    [26, -9, 4.6],
    [31, -3, 3.8],
    [32, 3, 3.4],
    [29, 8, 3],
  ].map(([x, y, size]) => ({
    points: ellipse(x, y, size, size, 10),
    colors: ["#dff6fa"],
    light: 1.2,
    outer: 2.4,
    painted: WET,
  })),
]
/** The joint of a stone that can be moved, from the face of the wall to the right. */
const joint: Glass = [
  {
    points: [
      2, -2, 2, -116, 7, -119, 52, -119, 57, -114, 57, -2, 51, -2, 51, -112, 8,
      -112, 8, -2,
    ],
    colors: [OPAL[0], OPAL[5], OPAL[2]],
    isSharp: true,
    light: 0.9,
    outer: 2.4,
    inner: 1,
    cut: (x, y) => Math.floor((y + x) / 38) + 20,
    painted: { ...MILK, round: 3 },
  },
]
/** And what is behind it. */
const hollow: Glass = [
  {
    points: box(3, -116, 53, 114),
    colors: ["#2c1c58", "#3a2670"],
    isSharp: true,
    light: 0.7,
    outer: 5,
    cut: (_, y) => (y < -60 ? 0 : 1),
    painted: {
      deep: "#140a30",
      high: "#7a60c0",
      round: 16,
      strokes: [line([8, -58, 50, -58], 3)],
    },
  },
  {
    points: [14, -2, 10, -20, 20, -32, 34, -33, 46, -22, 44, -2],
    colors: ["#e8b850"],
    light: 1,
    outer: 4,
    painted: GILT,
  },
]
const APART = 50
const STEPS = 5

export const lostSteps = secretLook({
  glasses: [print, joint, hollow],
  create(piece) {
    const way = piece.vx || 1
    const wall = (faceOf(piece) - piece.x) * way
    const prints = Array.from({ length: STEPS }, (_, i) => {
      const one = createPart(print).view
      // The last is only the heel: its toes are in the wall.
      one.position.set(wall + 8 - i * APART, i % 2 ? 1 : 8)
      return one
    })
    const inside = createPart(hollow).view
    const gap = createPart(joint).view
    inside.x = gap.x = wall
    const view = new Container({ children: [...prints] })
    const front = new Container({ children: [inside, gap] })
    for (const one of [view, front]) {
      one.position.set(piece.x, piece.y)
      one.scale.x = way
    }
    let knocked = 0
    return {
      view,
      // The wall would be over them otherwise.
      between: front,
      trembling: [gap],
      told: ({ what }) => void (what === "knocks" && (knocked = 1)),
      step() {
        if (piece.hits === 0) knocked = Math.max(0, knocked - 0.02)
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isOpen = piece.state === "open"
        inside.visible = isOpen
        gap.tint = opalTint(time)
        gap.alpha = isOpen
          ? 0.5
          : 0.16 + 0.05 * Math.sin(time / 31) + knocked * 0.5
        // They dry from the oldest on, and somebody always has just gone by.
        prints.forEach((one, i) => {
          const since = (time / 60 + i) % (STEPS + 1)
          one.alpha = 0.62 + 0.38 * clamp01(1 - Math.abs(since - 2) / 2)
        })
      },
      lights: () => [
        opalLight(
          faceOf(piece),
          piece.y - 50,
          piece.state === "open" ? 0.4 : 0.14,
          piece.steps,
          230,
        ),
      ],
    }
  },
})
