import { Container, Graphics } from "pixi.js"
import {
  BELLOWS_HEIGHT,
  BELLOWS_WIDTH,
  gustTop,
  PRESSED,
  pressedOf,
} from "@/src/sim/furniture/bellows"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { box } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const HALF = BELLOWS_WIDTH / 2
const FOLDS = 4
const HIGH = BELLOWS_HEIGHT - 34

/** The leather between the boards. Its foot is at 0. */
const leather: Glass = Array.from({ length: FOLDS }, (_, i) => {
  const high = HIGH / FOLDS
  const y = -i * high
  return {
    points: [
      -HALF + 34,
      y,
      -HALF + 14,
      y - high / 2,
      -HALF + 34,
      y - high,
      HALF - 34,
      y - high,
      HALF - 14,
      y - high / 2,
      HALF - 34,
      y,
    ],
    colors: ["#8a3f5a", "#7a3650", "#984a62"],
    isSharp: true,
    light: 0.68,
    outer: 5,
    cut: (x: number) => Math.floor((x + HALF) / 52),
  }
})
const board: Glass = [
  {
    points: [-HALF + 6, 12, HALF - 6, 12, HALF - 26, 34, -HALF + 26, 34],
    colors: ["#9a683e", "#8a5a38"],
    isSharp: true,
    light: 0.72,
    outer: 5,
    cut: (x) => Math.floor((x + HALF) / 60),
  },
  lip(-HALF, HALF),
]
const base: Glass = [
  {
    points: box(-HALF + 10, -16, HALF * 2 - 20, 16),
    colors: ["#6a4a36", "#74523c"],
    isSharp: true,
    light: 0.6,
    outer: 5,
    cut: (x) => Math.floor((x + HALF) / 48),
  },
]
const WISPS = 12

export const bellows: FurnitureLook = {
  glasses: [leather, board, base],
  create(piece, run) {
    const folds = createPart(leather).view
    const top = createPart(board).view
    const foot = createPart(base).view
    const air = new Graphics()
    air.blendMode = "add"
    const view = new Container({ children: [air, foot, folds, top] })
    folds.position.set(piece.x, piece.y - 12)
    foot.position.set(piece.x, piece.y)
    const highest = gustTop(piece, run)
    let warmth = 0
    return {
      view,
      step() {
        const to = piece.state === "blows" ? 1 : 0
        warmth += (to - warmth) * 0.12
      },
      draw(_, alpha) {
        const press = pressedOf(piece) * PRESSED
        top.position.set(piece.x, piece.y - BELLOWS_HEIGHT + press)
        folds.scale.y = 1 - press / HIGH
        air.clear()
        if (warmth < 0.02) return
        // Ribbons of warm air, which wind as they go up.
        const from = piece.y - BELLOWS_HEIGHT
        const high = from - highest
        const time = piece.steps + alpha
        for (let i = 0; i < WISPS; i += 1) {
          const part = ((time * 0.019 + i / WISPS) % 1) * 1.15
          const at = from - high * part
          const aside = ((i * 5) % WISPS) / WISPS - 0.46
          const points: number[] = []
          for (let j = 0; j <= 8; j += 1) {
            const y = at + j * 26
            points.push(
              piece.x +
                aside * BELLOWS_WIDTH * 0.92 +
                Math.sin(y * 0.018 + i + time * 0.06) * 18,
              Math.min(from, y),
            )
          }
          const fade = Math.min(1, (1.15 - part) * 4) * warmth
          air.poly(points, false).stroke({
            color: i % 2 ? "#ffb45a" : "#ffe0a8",
            width: 9,
            alpha: 0.42 * fade,
            cap: "round",
            join: "round",
          })
        }
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - BELLOWS_HEIGHT - 120,
          reach: 420,
          color: [1, 0.55, 0.22],
          strength: 0.3 + warmth * 1.1,
        },
      ],
    }
  },
}
