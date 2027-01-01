import { Container } from "pixi.js"
import { AWNING_HIGH } from "@/src/sim/furniture/awning"
import { CELL } from "@/src/sim/grid"
import { line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { createSpring } from "../spring"
import type { FurnitureLook } from "./figure"

const HALF = 2 * CELL
const SAGS = 26
const STRIPE = 30

/** Cloth of a shop that has long shut: so thick that it throws back what falls on it. */
const cloth: Glass = [
  {
    points: [
      -HALF, 0, -HALF / 2, SAGS * 0.7, 0, SAGS, HALF / 2, SAGS * 0.7, HALF, 0,
      HALF, 26, ...Array.from({ length: 8 }, (_, i) => {
        const x = HALF - (i + 0.5) * STRIPE
        return [x, 50 + 10 * (1 - Math.abs(x) / HALF), x - STRIPE / 2, 38]
      }).flat(), -HALF, 26,
    ], // prettier-ignore
    colors: ["#fff0cc", "#3aa898"],
    isSharp: true,
    light: 0.95,
    cut: (x) => Math.floor((x + HALF) / STRIPE) % 2,
    outer: 6,
    inner: 3,
    painted: {
      deep: "#4a3a9a",
      high: "#fffbe0",
      round: 12,
      strokes: [
        wash([-HALF, 34, 0, 46, HALF, 34], 10, 0.35),
        line([-HALF, 3, 0, SAGS + 3, HALF, 3], 4, { paint: "light" }),
      ],
    },
  },
]

/** Hangs in the street under a gap, and has caught many a weathercock. */
export const awning: FurnitureLook = {
  glasses: [cloth],
  create({ homeX, homeY }) {
    const { view } = createPart(cloth)
    view.position.set(homeX, homeY - AWNING_HIGH)
    const dent = createSpring(0, { stiffness: 0.2, damping: 0.86 })
    return {
      view: new Container({ children: [view] }),
      step: () => dent.step(0),
      told: () => dent.kick(0.5),
      draw: () => view.scale.set(1, 1 + dent.now()),
    }
  },
}
