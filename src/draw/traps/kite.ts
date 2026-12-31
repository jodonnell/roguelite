import { Container, Graphics } from "pixi.js"
import type { Trap } from "@/src/sim/traps/trap"
import { prizeOf } from "@/src/sim/traps/prize"
import { line, ring, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"

const GOLD = "#f0b840"
const TEAL = "#48a8a0"

/** A kite with a full purse at its cross. Whoever comes by up there has it. */
const kite: Glass = [
  {
    points: [0, -64, 50, -10, 0, 60, -50, -10],
    colors: [GOLD, TEAL, "#f6cc68", "#5cbab0"],
    isSharp: true,
    light: 1.12,
    outer: 5.5,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -10 ? 0 : 2),
    painted: {
      deep: "#6a4a8a",
      high: "#fff4c0",
      round: 12,
      depth: 0.5,
      strokes: [
        line([0, -58, 0, 0, 0, 54], 4),
        line([-44, -10, 0, -13, 44, -10], 4),
      ],
    },
  },
  {
    points: [
      -15, -14, -8, -25, 8, -25, 15, -14, 22, 6, 13, 19, -13, 19, -22, 6,
    ],
    colors: ["#b07848"],
    light: 1.05,
    outer: 4.6,
    painted: {
      deep: "#5a2a5a",
      high: "#ffdca0",
      round: 12,
      strokes: [
        line([-14, -15, 0, -11, 14, -15], 4.5, { paint: "#ffd860" }),
        spot(ring(0, 5, 7.5).slice(0, 24), "#ffd860"),
      ],
    },
  },
]
export const kiteGlasses = [kite]

const STRING = "#e8dcc0"

/**
 * It hangs in the air by a string to a place, so far from it. `pull` is how the air
 * draws at it, from -1 to 1.
 */
export const createKite = (
  trap: Trap,
  string: readonly [number, number],
  /** How many bows its tail has: a long one is seen from far below. */
  bows: number,
) => {
  const view = new Container()
  const place = prizeOf(trap)
  const tail = new Graphics()
  const figure = createPart(kite).view
  if (place) view.position.set(place.x, place.y)
  view.addChild(tail, figure)
  return {
    view,
    draw(now: Trap, pull: number, time: number) {
      view.visible = place !== null && !now.isSpent
      if (!view.visible) return
      const sway = Math.sin(time / 31) * 5
      const shake = Math.sin(time / 2.3) * Math.max(0, pull) * 2.5
      figure.position.set(pull * 8 + shake, sway)
      figure.rotation = 0.12 + pull * 0.3 + Math.sin(time / 43) * 0.06
      const [x, y] = string
      tail.clear()
      for (const [color, width] of [
        [INK, 6],
        [STRING, 2.4],
      ] as const) {
        tail
          .moveTo(figure.x, sway + 10)
          .quadraticCurveTo(x * 0.3 + pull * 30, y * 0.75, x, y)
          .stroke({ color, width })
      }
      // Its tail is what shows which way the air goes.
      let [from, down] = [
        figure.x - Math.sin(figure.rotation) * 56,
        sway + Math.cos(figure.rotation) * 56,
      ]
      const turn = Math.PI / 2 - pull * 1.25
      for (let i = 0; i < bows; i += 1) {
        const way =
          turn +
          Math.sin(time / (pull > 0.3 ? 5 : 20) - i * 0.9) *
            (bows > 8 ? 0.16 : 0.3)
        const [toX, toY] = [
          from + Math.cos(way) * 21,
          down + Math.sin(way) * 21,
        ]
        tail
          .moveTo(from, down)
          .lineTo(toX, toY)
          .stroke({ color: INK, width: 5 })
        const [u, v] = [Math.cos(way + 1.57) * 10, Math.sin(way + 1.57) * 10]
        const [a, b] = [Math.cos(way) * 5, Math.sin(way) * 5]
        const bow = [
          [toX + u - a, toY + v - b, toX + u + a, toY + v + b],
          [toX - u + a, toY - v + b, toX - u - a, toY - v - b],
        ].flat()
        tail
          .poly(bow)
          .fill(i % 2 ? TEAL : GOLD)
          .stroke({ color: INK, width: 3, join: "round" })
        from = toX
        down = toY
      }
    },
  }
}
