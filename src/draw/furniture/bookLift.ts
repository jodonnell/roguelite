import { Container, Graphics } from "pixi.js"
import { LIFT_RISE } from "@/src/sim/furniture/bookLift"
import { CELL } from "@/src/sim/grid"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { box, oval } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const HALF = 2 * CELL
const OAK = ["#7a5a3a", "#8a6844", "#6c5034"]

/** A tray with a rim of brass, hung from its upper edge. */
const tray: Glass = [
  {
    points: [-HALF, 4, HALF, 4, HALF - 10, 23, 10 - HALF, 23],
    colors: OAK,
    isSharp: true,
    light: 0.62,
    outer: 5,
    cut: (x) => Math.floor((x + HALF) / 48),
  },
  lip(-HALF, HALF),
]
/** A stack of heavy books, tied up with string. */
const weight: Glass = [
  {
    points: box(-34, 0, 68, 84),
    colors: ["#40588a", "#6a5484", "#4a6a4a", "#8a6a3c"],
    isSharp: true,
    light: 0.5,
    outer: 5,
    cut: (_, y) => Math.floor(y / 21),
  },
  {
    points: box(-5, 0, 10, 84),
    colors: ["#c9a468"],
    isSharp: true,
    light: 0.6,
    outer: 3,
  },
]
const wheel: Glass = [
  {
    points: oval(0, 0, 25),
    colors: ["#a8843e", "#b8944a", "#987636"],
    light: 0.6,
    outer: 5,
    cut: (x, y) => Math.floor(((Math.atan2(y, x) + Math.PI) * 6) / Math.PI / 2),
  },
  { points: oval(0, 0, 7), colors: ["#5a4630"], light: 0.6, outer: 3 },
]
/** The wheels are so far over the tray when it is at the top. */
const WHEELS_OVER = 5.4 * CELL
const WEIGHT_ASIDE = -HALF - 44

export const bookLift: FurnitureLook = {
  glasses: [tray, weight, wheel],
  create(piece) {
    const ropes = new Graphics()
    const parts = {
      tray: createPart(tray).view,
      weight: createPart(weight).view,
    }
    const wheels = [WEIGHT_ASIDE, 12 - HALF, HALF - 12].map((aside) => {
      const { view } = createPart(wheel)
      const over = piece.homeY - LIFT_RISE - WHEELS_OVER
      view.position.set(piece.x + aside, over)
      return view
    })
    return {
      view: new Container({
        children: [ropes, parts.weight, parts.tray, ...wheels],
      }),
      trembling: [parts.tray],
      draw(_, alpha) {
        const y = piece.wasY + (piece.y - piece.wasY) * alpha
        const up = piece.homeY - y
        const top = wheels[0].y
        const weightAt = top + 60 + up
        parts.tray.position.set(piece.x, y)
        parts.weight.position.set(piece.x + WEIGHT_ASIDE, weightAt)
        for (const one of wheels) one.rotation = up / 25
        ropes.clear()
        for (const [color, width] of [
          ["#1a1236", 9],
          ["#b8935c", 4],
        ] as const) {
          for (const aside of [12 - HALF, HALF - 12]) {
            ropes
              .moveTo(piece.x + aside, y + 6)
              .lineTo(piece.x + aside, top)
              .stroke({ color, width })
          }
          ropes
            .moveTo(piece.x + WEIGHT_ASIDE, weightAt + 4)
            .lineTo(piece.x + WEIGHT_ASIDE, top)
            .stroke({ color, width })
        }
      },
    }
  },
}
