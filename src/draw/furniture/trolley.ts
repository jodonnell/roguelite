import { Container } from "pixi.js"
import {
  HANDLES,
  TROLLEY_HEIGHT,
  TROLLEY_WIDTH,
} from "@/src/sim/furniture/trolley"
import { mix, placeOf } from "../between"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, oval, slices } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = TROLLEY_WIDTH / 2
const H = TROLLEY_HEIGHT
const WOOD = ["#8a5a3a", "#9a683e", "#7a4c34"]
const WHEEL = 20
const SPINES = [
  "#4a7ac0",
  "#c8883a",
  "#5a9a7a",
  "#8a5aa8",
  "#c8a050",
  "#3f8a98",
  "#b06a8a",
]

/** The books between its boards, each as wide as it likes. */
const books = Array.from({ length: 7 }, (_, i): Shape => {
  const x = -W + 26 + i * 25
  const high = 30 + ((i * 7) % 4) * 5
  return {
    points: box(x, -WHEEL * 2 - high, 23, high),
    colors: [SPINES[i]],
    isSharp: true,
    light: 0.72,
    outer: 3.6,
    cut: (_x, y) => (y < -WHEEL * 2 - high + 11 ? 0 : 1),
  }
})
/** Its foot is at 0, where the rails are. */
const body: Glass = [
  {
    points: box(-W + 14, -H + 8, W * 2 - 28, H - 40),
    colors: ["#2c2048"],
    isSharp: true,
    light: 0.4,
    outer: 5,
  },
  ...books,
  {
    points: box(-W + 6, -WHEEL * 2 - 2, W * 2 - 12, 17),
    colors: WOOD,
    isSharp: true,
    light: 0.7,
    outer: 5,
    cut: (x) => Math.floor((x + W) / 52),
  },
  ...[-1, 1].map((side): Shape => ({
    points: [
      side * (W - 14),
      -WHEEL * 2,
      side * W,
      -WHEEL * 2,
      side * (W + 4),
      -H - HANDLES,
      side * (W - 20),
      -H - HANDLES,
      side * (W - 20),
      -H - HANDLES + 13,
      side * (W - 10),
      -H - HANDLES + 13,
    ],
    colors: ["#ffcf4a", "#e0a838"],
    isSharp: true,
    light: 0.84,
    outer: 5,
    cut: (_, y) => (y < -H ? 0 : 1),
  })),
  lip(-W, W, -H + 1),
]
const wheel: Glass = [
  {
    points: oval(0, 0, WHEEL + 3, WHEEL + 3, 16),
    colors: ["#ffcf4a", "#a8763a"],
    light: 0.84,
    outer: 5.5,
    cut: slices(6),
  },
  { points: oval(0, 0, 6), colors: ["#4a3050"], light: 0.5, outer: 3 },
]

export const trolley: FurnitureLook = {
  glasses: [body, wheel],
  create(piece) {
    const cart = createPart(body).view
    const wheels = [-1, 1].map((side) => {
      const one = createPart(wheel).view
      one.position.set(side * (W - 42), -WHEEL)
      return one
    })
    const view = new Container({ children: [cart, ...wheels] })
    let rock = 0
    return {
      view,
      step() {
        rock *= 0.9
      },
      told({ what }) {
        rock = what === "bumps" ? 1 : 0.6
      },
      draw(_, alpha) {
        const { x, y } = placeOf(piece, alpha)
        view.position.set(x, y)
        cart.rotation = Math.sin(piece.steps * 0.6) * rock * 0.03
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        for (const one of wheels) one.rotation = turn
      },
    }
  },
}
