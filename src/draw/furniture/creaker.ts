import { Container } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { line, ring, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { createSpring } from "../spring"
import type { FurnitureLook } from "./figure"

const HALF = CELL
/** A loose board in the floor. Somebody has nailed it down again, and again. */
const board: Glass = [
  {
    points: [-HALF + 3, 1, HALF - 2, -2, HALF - 5, 17, -HALF + 7, 18],
    colors: ["#e8a860", "#d8945a"],
    isSharp: true,
    light: 1.1,
    cut: (x) => (x < 8 ? 0 : 1),
    outer: 5,
    inner: 3,
    painted: {
      deep: "#6a2f5c",
      high: "#fff0c0",
      round: 6,
      strokes: [
        line([-50, 6, -20, 9, 4, 6], 2.4, { strength: 0.6 }),
        line([14, 8, 34, 10, 52, 7], 2.4, { strength: 0.6 }),
        ...[-47, -40, 2, 15, 48].map((x) =>
          spot(ring(x, 5, 2.8).slice(0, 24), "ink"),
        ),
      ],
    },
  },
]

/** It tips under whoever walks on it, and says so. */
export const creaker: FurnitureLook = {
  glasses: [board],
  create({ homeX, homeY }) {
    const { view } = createPart(board)
    view.position.set(homeX, homeY)
    const tips = createSpring(0, { stiffness: 0.3, damping: 0.84 })
    return {
      view: new Container({ children: [view] }),
      step: () => tips.step(0),
      told: ({ x }) => tips.kick(x < homeX ? -0.03 : 0.03),
      draw: () => {
        view.rotation = tips.now()
      },
    }
  },
}
