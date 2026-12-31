import { Container, Graphics } from "pixi.js"
import { CORK_HEIGHT, CORK_WIDTH } from "@/src/sim/furniture/cork"
import { placeOf } from "../between"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { INK } from "../look"
import { box, oval } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = CORK_WIDTH / 2
const H = CORK_HEIGHT
const PORES = [
  [-52, 34, 6],
  [-22, 48, 4],
  [6, 30, 5],
  [34, 46, 7],
  [58, 28, 4],
] as const

/** Its top is at 0. The poet's teeth are in one end of it. */
const body: Glass = [
  {
    points: [-W, 4, W, 4, W - 8, H, -W + 8, H],
    colors: ["#c08c58", "#ae7c4c", "#cc9a64", "#b88452"],
    isSharp: true,
    light: 0.74,
    outer: 7,
    cut: (x, y) => Math.floor((x + 300) / 34) + (y > 34 ? 20 : 0),
  },
  {
    points: box(-W + 16, H - 16, CORK_WIDTH - 32, 16),
    colors: ["#5a4aa8", "#4c3e96"],
    light: 0.6,
    outer: 4,
    cut: (x) => Math.floor((x + 300) / 46),
  },
  ...PORES.map(([x, y, r]): Shape => ({
    points: oval(x, y, r, r * 0.7),
    colors: ["#6a4430"],
    light: 0.4,
    outer: 0,
  })),
  lip(-W, W),
]

export const cork: FurnitureLook = {
  glasses: [body],
  create(piece) {
    const trunk = createPart(body).view
    const rings = new Graphics()
    const view = new Container({ children: [trunk, rings] })
    let since = 999
    let before = piece.state
    return {
      view,
      step() {
        since += 1
        if (piece.state !== before) since = 0
        before = piece.state
      },
      draw({ step }, alpha) {
        const { x, y } = placeOf(piece, alpha)
        const time = step + alpha
        const isUnder = piece.state === "dunks"
        trunk.position.set(x, y + Math.sin(time * 0.045) * 2)
        trunk.rotation = Math.sin(time * 0.032) * 0.018 - piece.vy * 0.004
        trunk.scale.set(isUnder ? 1.06 : 1, isUnder ? 0.88 : 1)
        rings.clear()
        // The ink closes round it, and runs off in rings when it was pushed under.
        const surface = piece.homeY + H - 12
        rings
          .ellipse(x, surface, W + 14, 9)
          .stroke({ color: INK, width: 9 })
          .ellipse(x, surface, W + 14, 9)
          .stroke({ color: "#7a68d8", width: 4 })
        if (since > 40) return
        const part = since / 40
        rings.ellipse(x, surface, W + 20 + part * 150, 9 + part * 9).stroke({
          color: "#9a8af0",
          width: 5 * (1 - part),
          alpha: 1 - part,
        })
      },
    }
  },
}
