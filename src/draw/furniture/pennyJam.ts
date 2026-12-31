import { Container } from "pixi.js"
import { PENNY } from "@/src/sim/furniture/pennyJam"
import { placeOf, mix } from "../between"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { box, oval, slices } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const GOLD = ["#ffc23e", "#f2a92c", "#ffd564", "#e09a2a"]
/** A penny with a rocking horse on it, which is what it was saved for. */
const penny: Glass = [
  {
    points: oval(0, 0, PENNY, PENNY, 24),
    colors: GOLD,
    light: 0.86,
    outer: 7,
    cut: slices(16),
  },
  {
    points: oval(0, 0, PENNY * 0.76, PENNY * 0.76, 20),
    colors: ["#a86a24", "#b87a2c"],
    light: 0.7,
    outer: 5,
    cut: slices(7),
  },
  {
    points: [
      -46, 40, -34, 26, -34, 0, -22, -14, 10, -14, 22, -44, 34, -50, 40, -40,
      56, -26, 48, -16, 34, -20, 30, 2, 32, 26, 46, 40, 0, 54,
    ],
    colors: ["#ffe08a", "#ffd564"],
    isSharp: true,
    light: 0.98,
    outer: 5,
    cut: (x, y) => (x < 4 ? 0 : 1) + (y > 24 ? 2 : 0),
  },
  { points: oval(36, -34, 4), colors: ["#3a2030"], light: 0.3, outer: 1 },
]
/** The same from the side, once it lies. Its foot is at 0. */
const flat: Glass = [
  {
    points: box(-PENNY + 4, -26, PENNY * 2 - 8, 26),
    colors: GOLD,
    isSharp: true,
    light: 0.7,
    outer: 6,
    cut: (x) => Math.floor(x / 13),
  },
  lip(-PENNY, PENNY, -30),
]

export const pennyJam: FurnitureLook = {
  glasses: [penny, flat],
  create(piece) {
    const round = createPart(penny).view
    const lying = createPart(flat).view
    const view = new Container({ children: [round, lying] })
    let shiver = 0
    return {
      view,
      step() {
        shiver *= 0.86
      },
      told({ what }) {
        if (what === "rattle") shiver = 9
      },
      draw(_, alpha) {
        const { x, y } = placeOf(piece, alpha)
        lying.visible = piece.state === "lies"
        round.visible = !lying.visible
        lying.position.set(x, y)
        round.position.set(x + Math.sin(piece.steps * 2.2) * shiver, y)
        round.rotation = mix(piece.wasTurn, piece.turn, alpha)
      },
      lights: () => [
        {
          x: piece.homeX,
          y: piece.homeY,
          reach: 520,
          color: [1, 0.86, 0.5],
          strength: piece.state === "" ? 0.5 : 1.1,
        },
      ],
    }
  },
}
