import { Container } from "pixi.js"
import { SHELF_WIDE } from "@/src/sim/furniture/mothShelf"
import { strips } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { line } from "../glass/brush"
import { MILK } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { goldEdge } from "./gold"

const W = SHELF_WIDE / 2
const MOTHS = 3

/** What it turns out to be: clear glass with a gold edge. */
const shelf: Glass = [
  {
    points: [-W, 10, W, 10, W - 22, 40, 0, 50, -W + 22, 40],
    colors: OPAL,
    isSharp: true,
    light: 0.9,
    outer: 4,
    inner: 2.2,
    cut: strips(0, 41),
    painted: MILK,
  },
  ...goldEdge(-W, W),
]
/** One wing of a moth, up and to the right of 0. */
const wing: Glass = [
  {
    points: [0, 3, 6, -16, 24, -25, 31, -12, 22, 0, 19, 11, 8, 10],
    colors: OPAL,
    light: 1.12,
    outer: 3.2,
    inner: 2,
    cut: (_, y) => (y < -4 ? 0 : 1),
    painted: {
      ...MILK,
      strokes: [
        line([3, 0, 12, -11, 24, -20], 1.8, { strength: 0.6 }),
        line([4, 4, 11, 4, 19, 6], 1.8, { strength: 0.6 }),
      ],
    },
  },
]
const body: Glass = [
  {
    points: ellipse(0, 0, 4.5, 11, 12),
    colors: ["#b89ad8"],
    light: 0.95,
    outer: 3,
    painted: { deep: "#4a2a8c", high: "#f0d8ff", round: 5 },
  },
  {
    points: limb([-7, -22, -3, -14, 0, -9], [1.2, 1.8]),
    colors: ["#b89ad8"],
    light: 0.8,
    outer: 1.4,
  },
  {
    points: limb([7, -22, 3, -14, 0, -9], [1.2, 1.8]),
    colors: ["#b89ad8"],
    light: 0.8,
    outer: 1.4,
  },
]
const FLIES_UP = 110

export const mothShelf = secretLook({
  glasses: [shelf, wing, body],
  create(piece) {
    const board = createPart(shelf).view
    const moths = Array.from({ length: MOTHS }, (_, i) => {
      const wings = [-1, 1].map((way) => ({ way, view: createPart(wing).view }))
      const halo = createHalo(wing, 20)
      halo.blendMode = "add"
      const view = new Container({
        children: [
          halo,
          ...wings.map((one) => one.view),
          createPart(body).view,
        ],
      })
      return { view, wings, halo, home: (i - (MOTHS - 1) / 2) * 62 }
    })
    const view = new Container({
      children: [board, ...moths.map((one) => one.view)],
    })
    view.position.set(piece.x, piece.y)
    let seen = piece.state === "lit" ? 1 : 0
    return {
      view,
      step() {
        seen += (Number(piece.state === "lit") - seen) * 0.16
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isUp = piece.state === "lit"
        const since = isUp ? piece.steps + alpha : 0
        board.visible = seen > 0.01
        board.alpha = seen
        moths.forEach(({ view: one, wings, halo, home }, i) => {
          const part = Math.min(1, since / FLIES_UP)
          one.visible = part < 1
          // They sit, and now and then one of them opens its wings.
          const rests = Math.max(0, Math.sin(time / 29 + i * 2.1)) ** 5
          const open = isUp ? Math.sin(time * 0.9 + i) : 0.62 + rests * 0.38
          for (const { way, view: half } of wings) half.scale.x = way * open
          one.position.set(
            home * (1 + part * 1.4) + Math.sin(since / 9 + i * 2) * 26 * part,
            -15 - part * 210,
          )
          one.scale.set(0.95)
          one.alpha = 1 - part ** 3
          halo.tint = opalTint(time + i * 60)
          halo.alpha = 0.2 + rests * 0.24
        })
      },
      lights: () => [
        opalLight(piece.x, piece.y - 20, 0.25 + seen * 0.5, piece.steps, 320),
      ],
    }
  },
})
