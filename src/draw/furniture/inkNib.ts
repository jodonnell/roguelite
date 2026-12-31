import { Container, Graphics } from "pixi.js"
import {
  DROP,
  fullness,
  NIB_HEIGHT,
  NIB_WIDTH,
} from "@/src/sim/furniture/inkNib"
import { placeOf } from "../between"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { oval } from "../things/shapes"
import type { FurnitureLook } from "./figure"

const W = NIB_WIDTH / 2
const H = NIB_HEIGHT

/** Its tip is at 0. */
const nib: Glass = [
  {
    points: [
      -W * 0.5,
      -H,
      W * 0.5,
      -H,
      W,
      -H * 0.52,
      9,
      0,
      -9,
      0,
      -W,
      -H * 0.52,
    ],
    colors: ["#ffcf4a", "#e8b03a", "#ffdf80", "#d89c30"],
    isSharp: true,
    light: 0.86,
    outer: 6,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -H * 0.55 ? 2 : 0),
  },
  { points: oval(0, -H * 0.56, 9), colors: ["#2a1c4a"], light: 0.35, outer: 4 },
]
const INKS = ["#6a4ad8", "#5a3cc4", "#7c5ae6"]
const drop: Glass = [
  {
    points: [
      0,
      -DROP * 1.25,
      DROP * 0.2,
      -DROP * 0.8,
      DROP * 0.5,
      -DROP * 0.36,
      DROP * 0.3,
      -DROP * 0.03,
      -DROP * 0.3,
      -DROP * 0.03,
      -DROP * 0.5,
      -DROP * 0.36,
      -DROP * 0.2,
      -DROP * 0.8,
    ],
    colors: INKS,
    light: 0.98,
    outer: 5,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -DROP * 0.5 ? 2 : 0),
  },
  {
    points: oval(-DROP * 0.18, -DROP * 0.45, 6, 10),
    colors: ["#e8dcff"],
    light: 1.2,
    outer: 0,
  },
]

export const inkNib: FurnitureLook = {
  glasses: [nib, drop],
  create(piece) {
    const pen = createPart(nib).view
    const blob = createPart(drop).view
    const splash = new Graphics()
    const view = new Container({ children: [pen, blob, splash] })
    pen.pivot.set(0, -H)
    pen.position.set(piece.homeX, piece.homeY - H)
    let splashed = { x: 0, y: 0, steps: 99 }
    return {
      view,
      step() {
        splashed.steps += 1
      },
      told({ what, x, y }) {
        if (what === "splashes") splashed = { x, y, steps: 0 }
      },
      draw(_, alpha) {
        const full = fullness(piece)
        blob.visible = full > 0
        pen.rotation = piece.turn
        const at = placeOf(piece, alpha)
        blob.position.set(
          at.x,
          at.y + (piece.state === "swells" ? DROP * full : 0),
        )
        const tremble =
          piece.state === "swells" && full > 0.6
            ? Math.sin(piece.steps * 1.6) * 0.06
            : 0
        blob.scale.set(full * (1 + tremble), full * (1 - tremble))
        splash.clear()
        const time = splashed.steps + alpha
        if (time > 26) return
        for (let i = 0; i < 9; i += 1) {
          const way = Math.PI * (1 + (i + 0.5) / 9)
          const far = time * (5 + (i % 3) * 1.6)
          splash
            .circle(
              splashed.x + Math.cos(way) * far,
              splashed.y + Math.sin(way) * far * 0.8 + time * time * 0.2,
              Math.max(0, 11 - time * 0.42),
            )
            .fill(INKS[i % 3])
        }
      },
    }
  },
}
