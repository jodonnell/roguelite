import { Container } from "pixi.js"
import { BOOK, bookAt, BOOKS, COMES_OUT } from "@/src/sim/furniture/pushyBooks"
import { line } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box } from "../glass/shapes"
import { GILT, TIMBER } from "../secrets/paint"
import { opalLight, opalTint, secretLook } from "../secrets/opal"

const HALF = (BOOKS * BOOK.wide) / 2
const FOOT = -BOOK.foot
const COLORS = ["#7a4a8c", "#3c7c7c", "#a85c50", "#4c5ca8", "#8c7040"] as const
const TALL = [108, 96, 116, 102, 112] as const

/** Each stands on 0, and is as tall as it likes. */
const books: readonly Glass[] = COLORS.map((color, i): Glass => {
  const high = TALL[i]
  const half = BOOK.wide / 2 - 1
  return [
    {
      points: [-half, 0, -half, -high + 4, 0, -high, half, -high + 4, half, 0],
      colors: [color],
      light: 0.95,
      outer: 4.4,
      painted: {
        deep: "#24104c",
        high: "#ffe0c0",
        round: 9,
        strokes: [
          line([-half + 7, -8, -half + 7, -high + 14], 2, { strength: 0.5 }),
        ],
      },
    },
    ...[0.24, 0.78].map((part) => ({
      points: box(-half, -high * part - 4, half * 2, 8),
      colors: ["#e8b850"],
      isSharp: true,
      light: 0.95,
      outer: 2.6,
      painted: { ...GILT, round: 3 },
    })),
  ]
})
/** What they stand on: no more than a board on two feet. */
const shelf: Glass = [
  ...[-1, 1].map((way) => ({
    points: box(way * (HALF - 16) - 9, FOOT + 8, 18, BOOK.foot - 8),
    colors: ["#94543f"],
    isSharp: true,
    light: 0.85,
    outer: 4,
    painted: TIMBER,
  })),
  {
    points: box(-HALF - 12, FOOT - 1, 2 * HALF + 24, 13),
    colors: ["#a8644e", "#94543f"],
    isSharp: true,
    light: 0.85,
    outer: 4.4,
    cut: (x) => (x < 20 ? 0 : 1),
    painted: TIMBER,
  },
]
/** How much nearer one is that sticks out. */
const NEARER = { size: 0.17, down: 11 }

export const pushyBooks = secretLook({
  glasses: [...books, shelf],
  create(piece) {
    const board = createPart(shelf).view
    const row = books.map((glass, i) => {
      const halo = createHalo(glass, 30)
      halo.blendMode = "add"
      const view = new Container({ children: [halo, createPart(glass).view] })
      view.position.set(bookAt({ x: 0 }, i), FOOT)
      return { view, halo, out: 0 }
    })
    const outNow = () =>
      piece.state === "" ? COMES_OUT[piece.length - 1] : undefined
    const first = outNow()
    if (first !== undefined) row[first].out = 1
    const view = new Container({
      sortableChildren: true,
      children: [board, ...row.map((one) => one.view)],
    })
    view.position.set(piece.x, piece.y)
    return {
      view,
      step() {
        const out = outNow()
        row.forEach((one, i) => {
          one.out += (Number(i === out) - one.out) * (i === out ? 0.16 : 0.5)
        })
      },
      draw({ step }, alpha) {
        const time = step + alpha
        row.forEach(({ view: one, halo, out }, i) => {
          one.zIndex = out > 0.3 ? 2 : 1
          one.scale.set(1 + out * NEARER.size)
          one.y = FOOT + out * NEARER.down
          // It can hardly wait.
          one.rotation = out * Math.sin(time / 9 + i) * 0.014
          halo.tint = opalTint(time)
          halo.alpha = out * 0.3
        })
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - 90,
          piece.state === "done" ? 0.34 : 0.18,
          piece.steps,
          260,
        ),
      ],
    }
  },
})
