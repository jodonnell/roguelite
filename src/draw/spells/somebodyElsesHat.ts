import { Container, Graphics } from "pixi.js"
import { PUFF_STEPS } from "@/src/sim/spells/somebodyElsesHat"
import { smooth } from "../between"
import { between, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { INK } from "../look"
import { glowing, popIn, type SpellLook } from "./look"

const FELT = ["#6a4ad0", "#8a6cf0"]
const BAND = "#ffb84a"
const PLUME = "#f4e2b0"

/** It is too tall, dented, and has been sat on. Its brim is at 0, 0. */
const hat: Glass = [
  {
    points: limb([12, -34, 34, -62, 26, -84, 6, -88], [3, 9, 9, 2]),
    colors: [PLUME],
    light: 1.3,
    outer: 3.5,
    painted: {
      deep: "#b06a90",
      high: "#fffbe8",
      round: 7,
      strokes: [line([14, -38, 32, -62, 24, -82, 10, -87], 2.4)],
    },
  },
  {
    points: [-25, -4, -29, -40, -24, -66, -8, -60, 8, -70, 20, -58, 22, -4],
    colors: FELT,
    light: 1.1,
    outer: 4.5,
    cut: (x, y) => (x + y * 0.12 < 0 ? 0 : 1),
    painted: {
      deep: "#2c1a78",
      high: "#c8b8ff",
      round: 15,
      hatch: 0.15,
      strokes: [
        wash([-20, -52, 0, -47, 18, -52], 7, 0.5),
        ...between([-19, -44, -12, -36], [12, -46, 18, -36], 3, (points) =>
          line(points, 2.2, { strength: 0.6 }),
        ),
      ],
    },
  },
  {
    points: [-27, -22, 0, -17, 23, -22, 23, -7, 0, -2, -26, -7],
    colors: [BAND],
    light: 1.25,
    outer: 3.5,
    painted: { deep: "#a04a3a", high: "#fff0a8", round: 6 },
  },
  {
    points: limb([-46, -8, -26, 0, 0, 3, 26, 0, 46, -10], [4, 8, 8, 8, 4]),
    colors: FELT,
    light: 1.2,
    outer: 4.5,
    cut: (x) => (x < 5 ? 0 : 1),
    painted: { deep: "#2c1a78", high: "#d8ccff", round: 7 },
  },
]
const emblem: Glass = hat.map(({ points, cut, outer = 5, ...shape }) => ({
  ...shape,
  outer: outer * 0.85,
  points: points.map((at, i) => at * 0.86 + (i % 2 ? 37 : 0)),
  ...(cut && {
    cut: (x: number, y: number) => cut(x / 0.86, (y - 37) / 0.86),
  }),
}))

/** Before the hat goes, it is seen to. */
const LASTS = 330
const LEAVES = 40

/** A cloak of splinters that closes where the hero was, and is empty. */
const createPuff = () => {
  const pen = new Graphics()
  return {
    view: pen,
    draw(height: number, time: number) {
      const part = time / PUFF_STEPS
      pen.clear()
      for (let i = 0; i < 9; i += 1) {
        const turn = (i / 9) * Math.PI * 2 + part * 2.4
        const far = 20 + 66 * smooth(part)
        const [x, y] = [
          Math.cos(turn) * far * 0.8,
          -height / 2 + Math.sin(turn) * far,
        ]
        const size = 26 * (1 - part)
        const way = turn + Math.PI / 2
        const at = (angle: number, long: number) => [
          x + Math.cos(way + angle) * long,
          y + Math.sin(way + angle) * long,
        ]
        pen
          .poly([
            ...at(0, size * 1.5),
            ...at(1.7, size * 0.6),
            ...at(Math.PI, size),
            ...at(-1.7, size * 0.5),
          ])
          .fill({ color: i % 3 ? FELT[i % 2] : BAND, alpha: 1 - part ** 2 })
          .stroke({ color: INK, width: 3, alpha: 1 - part ** 2 })
      }
    },
  }
}

export const somebodyElsesHat: SpellLook = {
  emblem,
  colors: [...FELT, BAND],
  light: [0.75, 0.65, 1],
  pictures: [hat],
  create({ look }) {
    if (look === "puff") {
      const { view, draw } = createPuff()
      return { view, draw: ({ height }, time) => draw(height, time) }
    }
    const inner = glowing(hat, FELT[1], 22)
    const view = new Container({ children: [inner] })
    let lean = 0
    let last = 0
    return {
      view,
      draw({ height, width, facing, x, wasX }, time) {
        const past = Math.max(0, time - last)
        last = time
        // It lags behind whoever wears it, and never sits quite straight.
        const wanted = -0.13 * facing - (x - wasX) * 0.03
        lean += (wanted - lean) * Math.min(1, past * 0.2)
        const drop = 1 - popIn(time, 14)
        const going = smooth((time - LASTS + LEAVES) / LEAVES)
        inner.y = -height - 2 - drop * 130 - going * 60
        inner.rotation = lean + drop * 1.6 * facing + going * 2 * facing
        const big = Math.max(0.8, Math.min(1.35, width / 84))
        inner.scale.set(big * facing, big)
        view.alpha = 1 - going
      },
    }
  },
}
