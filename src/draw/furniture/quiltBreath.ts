import { Container, Graphics } from "pixi.js"
import { BREATH, breathOf } from "@/src/sim/furniture/quiltBreath"
import { mix } from "../between"
import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { PLINTH } from "../secrets/paint"
import type { FurnitureLook } from "./figure"
import { range } from "../glass/characters/tools"

const W = BREATH.width / 2
const DEEP = BREATH.low + BREATH.up + 20
/** The patches here are lighter than the hills, as this part moves. */
const PATCHES = ["#c47c98", "#7e9cd0", "#d8ac74", "#84b898", "#a488d0"]

/** Sewn along its waves, and a little out of line, as the hills are. */
const patches = (x: number, y: number) => {
  const by = y + Math.cos((x / W) * 1.5) * 14
  const row = Math.floor(by / 58)
  return (
    Math.floor((x + W + Math.sin(by / 60) * 12 + (row % 2) * 26) / 64) * 7 +
    row * 3
  )
}
const seam = (y: number) =>
  line(
    range(-5, 5).flatMap((i) => [
      (i / 5) * (W - 14),
      y - Math.cos((i / 5) * 1.5) * 14,
    ]),
    2.4,
    { strength: 0.6 },
  )

const belly: Glass = [
  {
    points: [
      -W + 3,
      DEEP,
      -W + 3,
      40,
      -W + 9,
      20,
      -W + 26,
      7,
      -W + 60,
      0,
      W - 60,
      0,
      W - 26,
      7,
      W - 9,
      20,
      W - 3,
      40,
      W - 3,
      DEEP,
    ],
    colors: PATCHES,
    light: 0.84,
    outer: 5.5,
    inner: 2.6,
    cut: patches,
    painted: {
      ...PLINTH,
      high: "#fff0f4",
      round: 34,
      strokes: [seam(28), seam(86), seam(144), seam(202), seam(260)],
    },
  },
]

export const quiltBreath: FurnitureLook = {
  glasses: [belly],
  create(piece) {
    const cloth = createPart(belly).view
    // What is in the fold isn't seen: the hills go over it.
    const fold = new Graphics()
      .rect(-W, -2 * DEEP, 2 * W, 2 * DEEP + 5)
      .fill(0xffffff)
    cloth.mask = fold
    const view = new Container({ children: [fold, cloth] })
    view.position.set(piece.homeX, piece.homeY)
    return {
      view,
      draw(_, alpha) {
        cloth.y = mix(piece.wasY, piece.y, alpha) - piece.homeY
        cloth.scale.x = 1 - breathOf(piece) * 0.012
      },
    }
  },
}
