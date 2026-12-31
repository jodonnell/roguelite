import { ColorMatrixFilter, Container, Graphics } from "pixi.js"
import { LASTS } from "@/src/sim/spells/theOtherOne"
import { smooth } from "../between"
import { foeGlasses } from "../foes/index"
import { createFoeFigure } from "../foes/figure"
import { line, ring, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { glowing, popIn, type SpellLook } from "./look"

const SILVER = ["#b8ecff", "#e8fbff", "#86c8f0"]
const FRAME = "#7a5ad8"

const mirrorAt = (y: number, size: number): Shape[] => [
  {
    points: limb([0, y + 28 * size, 0, y + 58 * size], [5 * size, 7 * size]),
    colors: [FRAME],
    light: 1.1,
    outer: 4,
    painted: { deep: "#2c1a78", high: "#d8c8ff", round: 5 },
  },
  {
    points: ellipse(0, y, 31 * size, 35 * size),
    colors: [FRAME, "#9a80f0"],
    light: 1.1,
    outer: 4.5,
    cut: (x, at) => ((Math.atan2(at - y, x) * 4) / Math.PI + 8) & 1,
    painted: { deep: "#2c1a78", high: "#e0d4ff", round: 6 },
  },
  {
    points: ellipse(0, y, 22 * size, 26 * size),
    colors: [SILVER[0], SILVER[1]],
    light: 1.4,
    outer: 3.5,
    cut: (x, at) => (x + (at - y) * 0.8 < 4 ? 0 : 1),
    painted: {
      deep: "#4a6ac8",
      high: "#ffffff",
      round: 10,
      strokes: [
        wash([-12, y - 10, -4, y - 18], 5, 0.8, "light"),
        // Somebody looks out of it.
        spot(ring(-7 * size, y - 2, 3.4 * size, 4.6 * size), "#2c3a90"),
        spot(ring(7 * size, y - 2, 3.4 * size, 4.6 * size), "#2c3a90"),
        line(
          [-8, 10, 0, 14, 9, 9].map((at, i) => at * size + (i % 2 ? y : 0)),
          2.6,
        ),
      ],
    },
  },
]
const emblem: Glass = mirrorAt(-10, 0.86)

const splinter: Glass = [
  {
    points: [26, 0, 2, 11, -20, 5, -14, -9, 5, -10],
    colors: [SILVER[1], SILVER[0]],
    isSharp: true,
    light: 1.5,
    outer: 4,
    cut: (x, y) => (y < x * 0.3 ? 0 : 1),
  },
]

/** All colors go to silver, so nobody takes it for a foe, and none of it is red. */
const inSilver = () => {
  const filter = new ColorMatrixFilter()
  const [r, g, b] = [0.42, 0.62, 0.3]
  const rows = [
    [0.72, 0.02],
    [0.98, 0.05],
    [1.18, 0.12],
  ].flatMap(([much, more]) => [r * much, g * much, b * much, 0, more])
  const alpha = [0, 0, 0, 1, 0]
  filter.matrix = [...rows, ...alpha] as unknown as ColorMatrixFilter["matrix"]
  return filter
}

const STEPS_OUT = 22
const FADES = 40

export const theOtherOne: SpellLook = {
  emblem,
  colors: SILVER,
  light: [0.7, 0.92, 1],
  pictures: [splinter],
  create({ double }) {
    if (!double) {
      const view = glowing(splinter, SILVER[1], 18)
      return {
        view,
        draw({ way, age, count }, time) {
          view.pivot.y = 18
          view.rotation = age < count * 4 ? time * 0.2 + count : way
          view.scale.set(1.15 * popIn(time, 8))
        },
      }
    }
    const figure = createFoeFigure(foeGlasses[double.kind], 1)
    const shown = new Container({ children: [figure.view] })
    shown.filters = [inSilver()]
    /** The glass that it comes out of, and goes back into. */
    const pool = new Graphics()
    const view = new Container({ children: [pool, shown] })
    let stepped = -1
    return {
      view,
      draw(thing, time, { run, alpha }) {
        for (; stepped < thing.age; stepped += 1) {
          figure.step(double, run.freeze > 0)
        }
        figure.draw(double, alpha)
        // It is drawn where it is in the room, which its view is already at.
        shown.position.set(-view.x, -view.y)
        const { height, width } = double
        const come = smooth(time / STEPS_OUT)
        const gone = smooth((time - LASTS + FADES) / FADES)
        shown.alpha = Math.min(1, come * 1.6) * (1 - 0.75 * gone)
        pool.clear()
        const wide = Math.max(1 - come, gone)
        if (wide < 0.02) return
        const [a, b] = [width * 0.5 + 34, height * 0.55 + 34]
        pool
          .ellipse(0, -height / 2, a * smooth(wide * 2), b)
          .fill({ color: SILVER[1], alpha: 0.55 })
          .stroke({ color: FRAME, width: 11 })
          .stroke({ color: SILVER[0], width: 4 })
      },
    }
  },
}
