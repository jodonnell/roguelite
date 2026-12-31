import { Container } from "pixi.js"
import { HEARTH } from "@/src/sim/furniture/coldHearth"
import { line, ring, wash } from "../glass/brush"
import { bricks, fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, box, ellipse, limb } from "../glass/shapes"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const W = HEARTH.width / 2
const H = HEARTH.height
const BLUE = ["#5a5490", "#665e9e", "#4e4880"]

/** Two stone owls hold the shelf up. They have never been warm. */
const owl = (way: number): Glass => [
  {
    points: limb(
      [way * (W - 26), 0, way * (W - 24), -70, way * (W - 28), -H + 78],
      [28, 25, 30],
    ),
    colors: BLUE,
    light: 0.66,
    outer: 5,
    inner: 2.6,
    cut: (_, y) => Math.floor(y / 52),
    painted: { ...PLINTH, round: 14 },
  },
  {
    points: ellipse(way * (W - 28), -H + 92, 34, 38, 24),
    colors: ["#7a74b4", "#8680c0"],
    light: 0.74,
    outer: 5,
    painted: {
      ...PLINTH,
      round: 14,
      strokes: [
        line(ring(way * (W - 28) - 13, -H + 84, 10), 3),
        line(ring(way * (W - 28) + 13, -H + 84, 10), 3),
        // Asleep on their feet
        line(
          [
            way * (W - 28) - 20,
            -H + 84,
            way * (W - 28) - 13,
            -H + 89,
            way * (W - 28) - 6,
            -H + 84,
          ],
          3,
        ),
        line(
          [
            way * (W - 28) + 6,
            -H + 84,
            way * (W - 28) + 13,
            -H + 89,
            way * (W - 28) + 20,
            -H + 84,
          ],
          3,
        ),
        line(
          [
            way * (W - 28) - 5,
            -H + 94,
            way * (W - 28),
            -H + 104,
            way * (W - 28) + 5,
            -H + 94,
          ],
          3,
        ),
      ],
    },
  },
]

const front: Glass = [
  {
    points: [-W, 0, -W, -H + 40, W, -H + 40, W, 0],
    colors: ["#4a4478", "#544e86", "#403a6a"],
    isSharp: true,
    light: 0.52,
    outer: 6,
    inner: 2.6,
    cut: bricks(66, 38, 5),
    painted: { ...PLINTH, round: 10 },
  },
  ...owl(-1),
  ...owl(1),
  {
    points: [
      -W - 14,
      -H + 46,
      -W - 20,
      -H + 26,
      -W + 6,
      -H + 8,
      W - 6,
      -H + 8,
      W + 20,
      -H + 26,
      W + 14,
      -H + 46,
    ],
    colors: ["#8a78b8", "#9684c4", "#7c6cac"],
    isSharp: true,
    light: 0.76,
    outer: 6,
    inner: 2.6,
    cut: (x) => Math.floor((x + 400) / 62),
    painted: {
      ...PLINTH,
      strokes: [line([-W - 14, -H + 28, 0, -H + 24, W + 14, -H + 28], 3)],
    },
  },
]

const hole: Glass = [
  {
    points: arch(0, 0, 164, 176),
    colors: ["#17122c", "#1d1736"],
    light: 0.5,
    outer: 6,
    inner: 2,
    cut: fan(0, -90, 9),
    painted: {
      deep: "#0c0820",
      high: "#4c3e80",
      round: 26,
      strokes: [wash([-60, -8, 0, -14, 60, -8], 16, 0.7)],
    },
  },
  // Logs that were laid a hundred years ago, and are still quite new
  ...[
    [-48, -10, 34, -16],
    [-32, -16, 50, -9],
    [-28, -30, 30, -27],
  ].map((points) => ({
    points: limb(points, [10, 11]),
    colors: ["#7a5a76", "#86648a"],
    light: 0.72,
    outer: 4,
    painted: { ...PLINTH, round: 6 },
  })),
]
const spark: Glass = OPAL.slice(0, 1).map((color) => ({
  points: [0, -20, 5, -5, 20, 0, 5, 5, 0, 20, -5, 5, -20, 0, -5, -5],
  colors: [color],
  isSharp: true,
  light: 1.7,
  outer: 1.6,
}))
/** Where the flue begins, there is light, though there is no reason for it. */
const flue: Glass = [
  {
    points: ellipse(0, 0, 52, 11, 22),
    colors: OPAL,
    light: 1.2,
    outer: 3,
    inner: 1.8,
    cut: fan(0, 0, 8),
    painted: MILK,
  },
]
const knob: Glass = [
  {
    points: box(-9, -20, 18, 20),
    colors: ["#ffd564"],
    light: 1,
    outer: 3.4,
    painted: GILT,
  },
]

const SPARKS = 9
const RISE_STEPS = 130

export const coldHearth = secretLook({
  glasses: [front, hole, spark, flue, knob],
  create(piece) {
    const light = createHalo(flue, 60)
    light.blendMode = "add"
    const mouth = new Container({
      children: [light, createPart(flue).view],
    })
    mouth.position.set(0, -158)
    const sparks = Array.from({ length: SPARKS }, () => createPart(spark).view)
    const clocks = [-1, 1].map((way) => {
      const one = createPart(knob).view
      one.position.set(way * 70, -H + 9)
      return one
    })
    const view = new Container({
      children: [
        createPart(front).view,
        createPart(hole).view,
        mouth,
        ...sparks,
        ...clocks,
      ],
    })
    view.position.set(piece.x, piece.y)
    let pull = 0
    let time = piece.id * 40
    return {
      view,
      step() {
        pull += (piece.turn - pull) * 0.2
        time += 1 + pull * 5
      },
      draw({ step }, alpha) {
        sparks.forEach((one, i) => {
          const age = (time / RISE_STEPS + i / SPARKS) % 1
          // They start wide apart, and are drawn together by the flue.
          const aside = Math.sin(i * 2.4) * 66 * (1 - age * 0.72)
          one.position.set(
            aside + Math.sin(time / 19 + i) * 5,
            -18 - age * (140 + pull * 90),
          )
          one.rotation = time / 40 + i
          one.scale.set(
            (0.3 + 0.4 * Math.sin(age * Math.PI)) * (1 + pull * 0.6),
          )
          one.alpha = Math.min(1, Math.sin(age * Math.PI) * 1.6)
        })
        mouth.scale.set(0.9 + pull * 0.3, 0.8 + pull * 0.6)
        light.tint = opalTint(step + alpha)
        light.alpha = 0.25 + 0.6 * pull
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - 140,
          0.34 + pull * 0.7,
          piece.steps,
          360 + pull * 240,
        ),
      ],
    }
  },
})
