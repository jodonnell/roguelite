import { Container } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { box } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const HALF = CELL / 2
const WOODS = [
  ["#a8643e", "#8a4a3c"],
  ["#c08048", "#94543c"],
  ["#96543f", "#b06c46"],
]
/** One cell of floor: short blocks laid in turns, over a beam. */
const plankOf = (wood: readonly string[]): Glass => [
  {
    points: box(-HALF, 2, CELL, 34),
    colors: wood,
    isSharp: true,
    light: 0.66,
    outer: 4,
    cut: (x, y) => Math.floor((x + HALF) / 20) + (y > 22 ? 5 : 0),
  },
  {
    points: box(-HALF, 34, CELL, 14),
    colors: ["#4a2838", "#542e3c"],
    isSharp: true,
    light: 0.5,
    outer: 4,
  },
  lip(-HALF, HALF),
]
const planks = WOODS.map(plankOf)
/** What is left of the first and the last of them, sticking out over the hole. */
const stump: Glass = [
  {
    points: [-HALF, 2, 4, 4, -10, 14, 0, 26, -16, 34, -10, 46, -HALF, 48],
    colors: WOODS[0],
    isSharp: true,
    light: 0.6,
    outer: 5,
    cut: (_, y) => Math.floor(y / 16),
  },
]
const GRAVITY = 0.7
const LAST = 70

/** A floor that is laid of pieces, and flies apart into them. */
export const boards: FurnitureLook = {
  glasses: [...planks, stump],
  create(piece) {
    const view = new Container()
    const loose = Array.from({ length: piece.length }, (_, i) => {
      const { view: made } = createPart(planks[(i * 2 + (i % 5)) % 3])
      made.position.set((i - (piece.length - 1) / 2) * CELL, 0)
      const aside = (i + 0.5) / piece.length - 0.5
      return { made, x: made.x, aside, lift: 5 + ((i * 7) % 5) * 1.6 }
    })
    const stumps = [-1, 1].map((side) => {
      const { view: made } = createPart(stump)
      made.position.set((side * (piece.length - 1) * CELL) / 2, 0)
      made.scale.x = -side
      return made
    })
    view.addChild(...stumps, ...loose.map(({ made }) => made))
    view.position.set(piece.homeX, piece.homeY)
    return {
      view,
      draw(run, alpha) {
        const isBroken = piece.state === "broken"
        const steps = piece.steps + (run.freeze > 0 ? 0 : alpha)
        for (const one of stumps) one.visible = isBroken
        for (const { made, x, aside, lift } of loose) {
          made.visible = !isBroken || steps < LAST
          if (!isBroken) continue
          made.position.set(
            x + aside * steps * 9,
            (GRAVITY * steps * steps) / 2 - lift * steps,
          )
          made.rotation = aside * steps * 0.12
          made.alpha = Math.min(1, (LAST - steps) / 20)
        }
      },
    }
  },
}
