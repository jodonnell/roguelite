import { Container, Graphics } from "pixi.js"
import { LAMP_HEIGHT, LAMP_WIDTH } from "@/src/sim/furniture/nightLamp"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { oval } from "../things/shapes"
import type { FurnitureLook } from "./figure"

const W = LAMP_WIDTH / 2
const H = LAMP_HEIGHT

/** A lamp with a nightcap on. Its foot is at 0. */
const lamp = (panes: readonly string[], light: number): Glass => [
  {
    points: [
      -W * 0.6,
      -H * 0.78,
      W * 0.6,
      -H * 0.78,
      W,
      -H * 0.4,
      W * 0.5,
      -10,
      -W * 0.5,
      -10,
      -W,
      -H * 0.4,
    ],
    colors: panes,
    isSharp: true,
    light,
    outer: 6,
    cut: (x) => Math.floor((x + W) / 20),
  },
  {
    points: [
      -W * 0.86,
      -H * 0.74,
      -W * 0.3,
      -H * 0.98,
      W * 0.5,
      -H * 1.1,
      W * 1.1,
      -H * 0.94,
      W * 0.5,
      -H * 0.94,
      W * 0.86,
      -H * 0.74,
    ],
    colors: ["#5a4a9a", "#6a58ac"],
    light: 0.62,
    outer: 6,
    cut: (x) => Math.floor((x + W) / 26),
  },
  {
    points: oval(W * 1.12, -H * 0.93, 9),
    colors: ["#ffe08a"],
    light: 0.9,
    outer: 4,
  },
  {
    points: [-W * 0.6, -14, W * 0.6, -14, W * 0.36, 2, -W * 0.36, 2],
    colors: ["#c9963a", "#b8852e"],
    isSharp: true,
    light: 0.72,
    outer: 5,
  },
]
const dark = lamp(["#4a5488", "#56608f", "#434c80"], 0.5)
const lit = lamp(["#ffd98a", "#ffc45a", "#ffe6a8"], 1.5)

export const nightLamp: FurnitureLook = {
  glasses: [dark, lit],
  create(piece) {
    const off = createPart(dark).view
    const on = createPart(lit).view
    const glow = new Graphics()
    glow.blendMode = "add"
    for (const [size, alpha] of [
      [150, 0.05],
      [105, 0.07],
      [70, 0.1],
    ]) {
      glow.circle(0, -H * 0.4, size).fill({ color: "#ffc860", alpha })
    }
    const view = new Container({ children: [glow, off, on] })
    view.position.set(piece.x, piece.y)
    let burns = piece.state === "lit" ? 1 : 0
    return {
      view,
      step() {
        burns += ((piece.state === "lit" ? 1 : 0) - burns) * 0.14
      },
      draw({ step }, alpha) {
        const flicker = 1 + Math.sin((step + alpha) * 0.19) * 0.04
        on.alpha = burns
        glow.alpha = burns
        glow.scale.set(flicker)
        // It hangs, and swings a little when it was struck.
        const swing = piece.steps < 90 ? Math.sin(piece.steps * 0.2) : 0
        view.rotation = swing * 0.07 * (1 - Math.min(1, piece.steps / 90))
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - H * 0.4,
          reach: 640,
          color: [1, 0.78, 0.4],
          strength: burns * 1.3,
        },
      ],
    }
  },
}
