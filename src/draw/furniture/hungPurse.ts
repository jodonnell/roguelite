import { Container, Graphics } from "pixi.js"
import { PURSE_HIGH } from "@/src/sim/furniture/hungPurse"
import { CELL } from "@/src/sim/grid"
import { line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { createSpring } from "../spring"
import { GILT } from "../secrets/paint"
import { opalLight, opalTint, secretLook } from "../secrets/opal"

/** It hangs at 0 by its neck. Somebody has saved for long. */
const purse: Glass = [
  {
    points: [
      -8, 4, -20, 16, -29, 34, -28, 52, -16, 63, 2, 66, 18, 62, 29, 50, 28, 32,
      19, 15, 8, 4,
    ],
    colors: ["#a8485c", "#c05c6c", "#8c3c58"],
    light: 0.98,
    outer: 5,
    inner: 2.2,
    cut: (x) => (x < -9 ? 0 : x < 10 ? 1 : 2),
    painted: {
      deep: "#3c1444",
      high: "#ffc0a8",
      round: 17,
      strokes: [
        line([-5, 8, -15, 28, -14, 46], 2.4, { strength: 0.55 }),
        line([5, 8, 14, 26, 15, 44], 2.4, { strength: 0.55 }),
        wash([-22, 40, -6, 60, 16, 58], 9, 0.3),
      ],
    },
  },
  {
    points: [-15, -7, -5, -3, 0, -10, 6, -3, 15, -8, 9, 7, -9, 7],
    colors: ["#c05c6c"],
    light: 1,
    outer: 4,
    painted: { deep: "#3c1444", high: "#ffc0a8" },
  },
  // One coin has worn a hole into it already.
  {
    points: ellipse(13, 50, 10, 10, 16),
    colors: ["#ffd564"],
    light: 1.2,
    outer: 3.6,
    painted: GILT,
  },
]

export const hungPurse = secretLook({
  glasses: [purse],
  create(piece) {
    const thread = new Graphics()
    const long = Math.max(60, piece.length * CELL - PURSE_HIGH - 34)
    thread
      .moveTo(0, 0)
      .lineTo(0, long)
      .stroke({ width: 7, color: "#1c1238", alpha: 0.85 })
      .moveTo(0, 0)
      .lineTo(0, long)
      .stroke({ width: 3, color: "#ffffff" })
    const bag = createPart(purse).view
    bag.y = long
    const view = new Container({ children: [thread, bag] })
    view.position.set(piece.x, piece.y - PURSE_HIGH - 34 - long)
    const swing = createSpring(0, { stiffness: 0.01, damping: 0.985 })
    return {
      view,
      trembling: [bag],
      step: () => swing.step(0),
      told: () => swing.kick(0.02),
      draw({ step }, alpha) {
        const time = step + alpha
        const isCut = piece.state === "cut"
        view.rotation = swing.now() + Math.sin(time / 48) * 0.022
        bag.visible = !isCut
        // The rest of the thread springs up.
        thread.scale.y = isCut ? 0.45 : 1
        thread.tint = opalTint(time)
      },
      lights: () =>
        piece.state === "cut"
          ? []
          : [opalLight(piece.x, piece.y - PURSE_HIGH, 0.24, piece.steps, 240)],
    }
  },
})
