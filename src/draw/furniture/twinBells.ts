import { EYE_LIGHT } from "@/src/draw/glass/gaze"
import { Container, Graphics } from "pixi.js"
import { APART, BELL_HEIGHT, BELL_WIDTH } from "@/src/sim/furniture/twinBells"
import { mix } from "../between"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { INK } from "../look"
import { oval, slices } from "../things/shapes"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = BELL_WIDTH / 2
const H = BELL_HEIGHT
/** The wheel is so far over the bells when they hang level. */
const WHEEL_UP = 420
const WHEEL = 74

/** They have faces, and look away from each other. */
const bell = (side: number, metal: readonly string[], band: string): Glass => [
  {
    points: oval(0, H - 6, 20, 17),
    colors: ["#7a4a34"],
    light: 0.8,
    outer: 5,
  },
  {
    points: [
      -W * 0.6,
      8,
      W * 0.6,
      8,
      W * 0.72,
      H * 0.42,
      W,
      H * 0.86,
      W * 0.96,
      H - 8,
      -W * 0.96,
      H - 8,
      -W,
      H * 0.86,
      -W * 0.72,
      H * 0.42,
    ],
    colors: metal,
    isSharp: true,
    light: 0.8,
    outer: 6.5,
    cut: (x, y) => Math.floor((x + W) / 36) + Math.floor(y / 54) * 9,
  },
  {
    points: [
      -W * 0.9,
      H * 0.7,
      W * 0.9,
      H * 0.7,
      W * 0.98,
      H * 0.83,
      -W * 0.98,
      H * 0.83,
    ],
    colors: [band],
    isSharp: true,
    light: 0.95,
    outer: 4,
    cut: (x) => Math.floor((x + W) / 26),
  },
  ...[-1, 1].flatMap((eye) => {
    const x = side * 20 + eye * 21
    return [
      {
        points: oval(x, H * 0.36, 15, 17),
        colors: [EYE_LIGHT],
        light: 1.3,
        outer: 4,
      },
      {
        points: oval(x + side * 7, H * 0.38, 6, 8),
        colors: ["#24163a"],
        light: 0.3,
        outer: 1,
      },
      // A brow each, drawn down
      {
        points: [
          x - 18,
          H * 0.24 - eye * 5,
          x + 18,
          H * 0.24 + eye * 5,
          x,
          H * 0.29,
        ],
        colors: ["#5a3428"],
        isSharp: true,
        light: 0.6,
        outer: 3,
      },
    ]
  }),
  {
    points: [
      side * 20 - 16,
      H * 0.6,
      side * 20,
      H * 0.555,
      side * 20 + 16,
      H * 0.6,
      side * 20,
      H * 0.585,
    ],
    colors: ["#5a2a2a"],
    light: 0.4,
    outer: 3,
  },
  lip(-W * 0.72, W * 0.72),
]
const low = bell(-1, ["#c98a34", "#b87a2c", "#d99a40"], "#5ab8a8")
const high = bell(1, ["#8aa0b8", "#7a90ac", "#9ab0c4"], "#c86a9a")
const wheel: Glass = [
  {
    points: oval(0, 0, WHEEL, WHEEL, 24),
    colors: ["#8a5a3a", "#7a4c34", "#9a683e"],
    light: 0.66,
    outer: 6,
    cut: slices(10),
  },
  { points: oval(0, 0, 26), colors: ["#ffcf4a"], light: 0.95, outer: 5 },
]

export const twinBells: FurnitureLook = withEyes({
  glasses: [low, high, wheel],
  create(piece) {
    const rope = new Graphics()
    const turning = createPart(wheel).view
    const axle = { x: piece.homeX, y: piece.homeY - WHEEL_UP }
    turning.position.copyFrom(axle)
    const bells = [low, high].map((glass) => createPart(glass).view)
    const view = new Container({ children: [rope, turning, ...bells] })
    return {
      view,
      draw(_, alpha) {
        const sink = mix(piece.wasY, piece.y, alpha) - piece.homeY
        const sway = mix(piece.wasTurn, piece.turn, alpha)
        turning.rotation = -sink / WHEEL
        rope.clear()
        bells.forEach((one, i) => {
          const side = i === 0 ? -1 : 1
          const x = piece.x + side * APART
          const y = piece.homeY - side * sink
          one.position.set(x, y)
          one.rotation = sway * 0.4
          // It runs over the wheel, and out over a small one to each side.
          for (const [width, color] of [
            [12, INK],
            [5, "#c9963a"],
          ] as const) {
            rope
              .moveTo(axle.x, axle.y - WHEEL)
              .lineTo(x, axle.y - WHEEL + 26)
              .lineTo(x, y + 6)
              .stroke({ color, width, join: "round" })
          }
        })
      },
    }
  },
})
