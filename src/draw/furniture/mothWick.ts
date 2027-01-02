import { Container } from "pixi.js"
import { CANDLE } from "@/src/sim/furniture/mothWick"
import { clamp01 } from "../between"
import { line, spot, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { GILT, MILK } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

/** A stout one on a dish, that has wept down one side. */
const candle: Glass = [
  {
    points: limb([0, -84, 1, -94, 5, -101], [2.6, 2.2, 1.8]),
    colors: ["#4a3458"],
    light: 0.7,
    outer: 2.8,
  },
  {
    points: [
      -23, -6, -24, -50, -22, -78, -12, -86, 2, -82, 15, -87, 22, -76, 22, -48,
      27, -34, 24, -22, 22, -6,
    ],
    colors: ["#f2e4cc", "#e0ccb8", "#f8eedc"],
    light: 0.96,
    outer: 4.6,
    inner: 2,
    cut: (x, y) => (y < -58 ? 2 : 0) + (x < 4 ? 0 : 1),
    painted: {
      deep: "#8c5c88",
      high: "#ffffff",
      round: 12,
      strokes: [
        line([14, -74, 16, -56, 13, -40], 2.4, { strength: 0.5 }),
        wash([-15, -74, -17, -14], 9, 0.3),
      ],
    },
  },
  {
    points: [-38, -8, -24, -13, 24, -13, 38, -8, 27, 0, -27, 0],
    colors: ["#ffd564", "#eab048"],
    light: 0.95,
    outer: 4.4,
    cut: (x) => (x < 6 ? 0 : 1),
    painted: { ...GILT, round: 5 },
  },
]
const flame: Glass = [
  {
    points: [1, -34, 10, -15, 9, -2, 0, 4, -9, -2, -9, -13],
    colors: [OPAL[3], "#ffc860"],
    light: 1.5,
    outer: 2.8,
    inner: 0.01,
    cut: (_, y) => (y < -12 ? 0 : 1),
    painted: { ...MILK, deep: "#e08a40" },
  },
]
/** One half of the moth, from its middle to the right. */
const wing: Glass = [
  {
    points: [0, -3, 10, -20, 27, -23, 30, -10, 19, 0, 23, 10, 12, 15, 0, 5],
    colors: OPAL,
    light: 1.25,
    outer: 3.4,
    inner: 1.8,
    cut: (x, y) => (y < 0 ? 0 : 1) + (x > 16 ? 2 : 0),
    painted: { ...MILK, strokes: [spot(ellipse(19, -12, 3.4), "#5a3a8c")] },
  },
]
const body: Glass = [
  {
    points: limb([0, -11, 0, 11], [5, 3.4]),
    colors: ["#fff0d0"],
    light: 1.1,
    outer: 3,
    painted: { deep: "#8a6a9a", high: "#ffffff" },
  },
]
const FLIES = 70

export const mothWick = secretLook({
  glasses: [candle, flame, wing, body],
  create(piece) {
    const stick = createPart(candle).view
    const fire = createPart(flame).view
    const glow = createHalo(flame, 46)
    glow.blendMode = "add"
    const burns = new Container({ children: [glow, fire], y: -CANDLE.wick + 2 })
    const wings = [1, -1].map(() => createPart(wing).view)
    const moth = new Container({ children: [...wings, createPart(body).view] })
    const view = new Container({ children: [stick, burns, moth] })
    view.position.set(piece.x, piece.y)
    return {
      view,
      trembling: [stick, moth],
      draw({ hero, step }, alpha) {
        const time = step + alpha
        const isLit = piece.state === "lit"
        const since = isLit ? clamp01((piece.steps + alpha) / FLIES) : 0
        burns.visible = isLit
        burns.scale.set(1, 1 + Math.sin(time / 7) * 0.07)
        burns.skew.x = Math.sin(time / 11) * 0.08
        glow.tint = opalTint(270)
        glow.alpha = 0.7
        moth.visible = since < 1
        // Once round the flame for joy, and then over to whoever lit it.
        const goesX = (hero.x - piece.x) * since ** 2
        const goesY =
          (hero.y - hero.height - piece.y + CANDLE.wick) * since ** 2
        const loop = Math.sin(since * Math.PI)
        moth.position.set(
          goesX + Math.sin(since * 11) * 52 * loop,
          -CANDLE.wick - 8 + goesY - loop * 46,
        )
        // It looks at the cold wick, and lifts its wings a little.
        const sighs = Math.max(0, Math.sin(time / 37)) ** 6
        const open = isLit
          ? 0.55 + 0.45 * Math.sin(time * 0.9)
          : 0.68 + sighs * 0.3
        wings.forEach((one, i) => (one.scale.x = (i ? -1 : 1) * open))
        moth.rotation = isLit ? 0 : 0.14 + sighs * 0.08
      },
      lights: () =>
        piece.state === "lit"
          ? [
              {
                x: piece.x,
                y: piece.y - CANDLE.wick,
                reach: 420,
                strength: 0.6,
                color: [1, 0.78, 0.46],
              },
            ]
          : [opalLight(piece.x, piece.y - CANDLE.wick, 0.22, piece.steps, 240)],
    }
  },
})
