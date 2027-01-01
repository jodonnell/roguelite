import { Container } from "pixi.js"
import { LID_HEIGHT, LID_WIDTH } from "@/src/sim/furniture/waxLid"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = LID_WIDTH / 2
const H = LID_HEIGHT
/** Dull, as one can jump up through it. What is bright on it is its edge. */
const WAX = ["#a88a5c", "#9a7c54", "#b49668"]

const lid: Glass = [
  {
    points: [
      -W,
      8,
      W,
      8,
      W - 14,
      H * 0.8,
      40,
      H,
      0,
      H * 0.86,
      -44,
      H * 1.06,
      -W + 14,
      H * 0.8,
    ],
    colors: WAX,
    isSharp: true,
    light: 0.42,
    outer: 6,
    cut: (x) => Math.floor((x + W) / 34),
  },
  lip(-W, W),
]
const shard = (side: number): Glass => [
  {
    points: [
      side * W * 0.94,
      4,
      side * 8,
      6,
      side * 26,
      H * 0.5,
      side * 44,
      H * 0.9,
      side * W * 0.94,
      H * 0.8,
    ],
    colors: WAX,
    isSharp: true,
    light: 0.42,
    outer: 6,
    cut: (x) => Math.floor((x + W) / 34),
  },
]
const halves = [shard(-1), shard(1)]
const cracks: Glass = [
  {
    points: [-34, 14, -12, 20, 4, 14, 26, 24, 44, 16, 24, 32, 4, 22, -12, 30],
    colors: ["#8a5a24"],
    isSharp: true,
    light: 0.4,
    outer: 3,
  },
]

export const waxLid: FurnitureLook = {
  glasses: [lid, cracks, ...halves],
  create(piece) {
    const whole = createPart(lid).view
    const crack = createPart(cracks).view
    const parts = halves.map((glass) => createPart(glass).view)
    const view = new Container({ children: [...parts, whole, crack] })
    for (const one of [whole, crack, ...parts]) {
      one.position.set(piece.x, piece.y)
    }
    return {
      view,
      draw(_, alpha) {
        const isBroken = piece.state === "broken"
        whole.visible = !isBroken
        crack.visible = !isBroken && piece.hits > 0
        crack.scale.x = piece.hits
        const time = piece.steps + alpha
        parts.forEach((one, i) => {
          const side = i ? 1 : -1
          one.visible = isBroken && time < 60
          one.position.set(
            piece.x + side * time * 1.4,
            piece.y + time * time * 0.55 - time * 2,
          )
          one.rotation = -side * time * 0.035
          one.alpha = Math.min(1, (60 - time) / 20)
        })
      },
    }
  },
}
