import { Container } from "pixi.js"
import { starOf } from "../finds/look"
import { fan, strips } from "../glass/cuts"
import { along, between, line, ring, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { words } from "../words"
import { brushed } from "./brushed"
import { createEyes, createMouth } from "./face"
import type { FolkLook } from "./figure"

const GILT = ["#e09a2e"]
const SKIN = ["#ffd0a8", "#ffc498"]
const WHITE = ["#f4f2ff", "#dcdcf4"]
/** The middle of the frame, and half of its sizes. */
const MIDDLE = { x: 0, y: -246 }
const HALF = { x: 76, y: 96 }

/** A frame with a scroll at each corner, which nobody ordered. */
const frame: Glass = [
  brushed(
    Array.from({ length: 48 }, (_, i) => {
      const turn = (i / 48) * Math.PI * 2
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
      // Rather square, with bumps
      const far = 1 / Math.max(Math.abs(cos), Math.abs(sin)) ** 0.82
      const bump = 1 + (i % 4 === 0 ? 0.07 : i % 2 ? 0 : 0.03)
      return [cos * HALF.x * far * bump, sin * HALF.y * far * bump]
    }).flat(),
    GILT,
    {
      cut: fan(0, 0, 4),
      light: 1.1,
      outer: 5.4,
      inner: 2.8,
      painted: {
        high: "#ffd45e",
        deep: "#8a4428",
        round: 13,
        strokes: along(ring(0, 0, 67, 87), 30, (x, y, way) =>
          line(
            [
              x - Math.sin(way) * 8,
              y + Math.cos(way) * 8,
              x + Math.cos(way) * 4,
              y + Math.sin(way) * 4,
              x + Math.sin(way) * 8,
              y - Math.cos(way) * 8,
            ],
            2.4,
            { strength: 0.6 },
          ),
        ),
      },
    },
  ),
  brushed(ellipse(0, 2, 58, 77), "#3a5c5a", {
    light: 0.7,
    outer: 5,
    painted: {
      relief: 0.3,
      hatch: 0.25,
      // The varnish has cracked.
      strokes: [
        line([-50, -20, -38, -30, -40, -46, -28, -56], 1.4, { strength: 0.6 }),
        line([-38, -30, -26, -34], 1.2, { strength: 0.6 }),
        line([44, -36, 36, -48, 40, -56], 1.4, { strength: 0.6 }),
      ],
    },
  }),
]
const bust: Glass = [
  brushed(
    [-54, 62, -50, 26, -28, 8, 26, 8, 48, 26, 53, 62, 20, 72, -22, 72],
    "#7a5ad8",
    {
      light: 1.15,
      outer: 4.6,
      painted: {
        high: "#b48cff",
        deep: "#2c1c74",
        strokes: between([-34, 18, -44, 40, -42, 66], [34, 18, 42, 40, 40, 66], 7, (at) =>
          line(at, 2.4, { strength: 0.55 }),
        ),
      },
    },
  ),
  // A ruff that was in fashion for one summer
  brushed(
    starOf(2, 12, 36, 27, 13).map((at, i) => (i % 2 ? 12 + (at - 12) * 0.5 : at)),
    WHITE[0],
    {
      light: 1.3,
      outer: 3,
      painted: {
        deep: "#8c88c4",
        round: 6,
        strokes: [line([-20, 12, 2, 16, 24, 12], 2, { strength: 0.5 })],
      },
    },
  ),
] // prettier-ignore
const head: Glass = [
  brushed(
    [
      -38, 2, -44, -22, -34, -46, -8, -56, 20, -52, 36, -36, 34, -18, 10, -30,
      -18, -20, -24, 6,
    ],
    WHITE,
    {
      light: 1.25,
      outer: 4.4,
      painted: {
        deep: "#7c78b8",
        strokes: between(
          [-36, -2, -40, -24, -24, -44],
          [30, -24, 26, -40, 6, -52],
          8,
          (at) => line(at, 2, { strength: 0.5 }),
        ),
      },
    },
  ),
  brushed(
    [-26, -18, -10, -34, 18, -36, 34, -18, 34, 6, 18, 22, -10, 22, -25, 6],
    SKIN[0],
    {
      light: 1.25,
      outer: 4.4,
      painted: {
        deep: "#c8706c",
        round: 18,
        strokes: [
          line([-6, -30, 8, -32, 22, -30], 1.6, { strength: 0.5 }),
          line([-4, -26, 8, -27, 20, -25], 1.4, { strength: 0.4 }),
          wash([-14, 8, -10, 14], 9, 0.5, "#ff8a7c"),
        ],
      },
    },
  ),
  brushed(ellipse(-22, -2, 7, 9), SKIN[1], { outer: 3 }),
]
/** It is the largest thing in the family. */
const nose: Glass = [
  brushed([-4, -14, 8, -12, 28, 4, 30, 14, 16, 18, -2, 12], "#ffb48c", {
    light: 1.3,
    outer: 4,
    painted: {
      deep: "#d0605c",
      strokes: [wash([22, 8, 24, 13], 7, 0.5, "#ff7c74")],
    },
  }),
]
const whiskers: Glass = [
  brushed(
    [
      0, -4, 18, -5, 36, 2, 48, 16, 30, 14, 14, 10, 0, 8, -16, 12, -34, 18,
      -46, 10, -30, 0, -16, -5,
    ],
    WHITE,
    {
      light: 1.35,
      outer: 3.8,
      painted: {
        deep: "#8c88c4",
        round: 8,
        strokes: [
          line([4, 2, 22, 2, 42, 13], 1.8, { strength: 0.5 }),
          line([2, 5, 16, 6, 28, 11], 1.6, { strength: 0.45 }),
          line([-3, 2, -18, 4, -38, 12], 1.8, { strength: 0.5 }),
        ],
      },
    },
  ),
] // prettier-ignore
const elbow: Glass = [
  brushed(limb([-22, -4, 6, 5, 36, -2], [12, 11, 9]), "#7a5ad8", {
    outer: 4.4,
    painted: { high: "#b48cff", deep: "#2c1c74" },
  }),
  brushed(limb([32, -5, 40, 1], [11, 11]), WHITE[0], { outer: 3, light: 1.3 }),
  brushed(ellipse(52, 0, 11, 8.6), SKIN[0], { outer: 3.4, light: 1.25 }),
]
const broken: Glass = [
  brushed([-34, -15, 62, -15, 62, 15, -40, 15, -31, 6, -42, 0, -30, -6], [
    "#ffd87c",
  ], { isSharp: true, light: 1.15, outer: 4 }),
] // prettier-ignore
const mended: Glass = [
  brushed(box(-88, -15, 176, 30), "#ffd87c", {
    isSharp: true,
    light: 1.15,
    outer: 4,
  }),
]
/** She has the nose, and a sword. */
const wife: Glass = [
  brushed(ellipse(0, 0, 41, 51), GILT, {
    cut: fan(0, 0, 18),
    outer: 4.6,
    inner: 2.2,
  }),
  brushed(ellipse(0, 0, 31, 41), ["#5a3a78", "#4c3068"], {
    cut: strips(0.4, 24),
    light: 0.8,
    outer: 3.4,
    inner: 1.6,
  }),
  brushed(
    limb([18, 34, 22, -28], [3, 2]),
    "#eef6ff",
    { light: 1.4, outer: 2.6 },
  ),
  brushed([-26, 36, -20, 14, 8, 12, 17, 32, 4, 39, -12, 40], "#48c4b0", {
    outer: 3.4,
  }),
  brushed(ellipse(-4, -12, 20, 20), "#8a4a34", { outer: 3.4 }),
  brushed(ellipse(-2, -4, 13, 16), SKIN[0], { outer: 3, light: 1.25 }),
  brushed([3, -10, 20, 3, 6, 5], "#ffb48c", { outer: 2.6, light: 1.3 }),
  brushed(limb([-6, -9, 0, -9], [2, 2]), "#1a1030", { outer: 0, light: 0.4 }),
] // prettier-ignore

const letter: Glass = [
  brushed(
    [-76, -46, 76, -50, 78, 50, -74, 52],
    ["#fff2d4", "#ffe8bc", "#fff8e6"],
    {
      isSharp: true,
      cut: (x, y) => (y < -Math.abs(x) * -0.72 - 44 ? 0 : x < 0 ? 1 : 2),
      light: 1.3,
    },
  ),
  brushed(limb([-72, -44, 0, 14, 72, -46], [3, 3]), "#c8a878", { outer: 3 }),
  brushed(starOf(0, 12, 26, 20, 9), "#8c6cec", { light: 1.2, outer: 6 }),
  brushed([-6, 2, 4, 2, 13, 14, 4, 18, -6, 16], "#e0d4ff", { outer: 0 }),
]

/** A portrait that leans out of its frame when there is something to tell. */
export const husband: FolkLook = {
  colors: ["#ffd978", "#fff2c8", "#b08a3c"],
  high: 356,
  shy: 0,
  keepsake: letter,
  create() {
    const eyes = createEyes({ apart: 11, across: 8, down: 9, lid: SKIN[0] })
    eyes.view.position.set(7, -13)
    const mouth = createMouth(8, 7)
    mouth.view.position.set(8, 17)
    const beard = Object.assign(createPart(whiskers).view, { x: 6, y: 8 })
    const beak = Object.assign(createPart(nose).view, { x: 12, y: -6 })
    const face = new Container({
      children: [createPart(head).view, mouth.view, eyes.view, beard, beak],
      y: -14,
    })
    const sleeve = Object.assign(createPart(elbow).view, { x: 0, y: 74 })
    const man = new Container({
      children: [createPart(bust).view, face, sleeve],
    })
    const hers = Object.assign(createPart(wife).view, { x: -150, y: 14 })
    const label = words("…’s Husband", 13, 0, {
      size: 17,
      color: "#4a2c1c",
      isFixed: true,
    })
    const name = words("Ottoline’s Husband", 0, 0, {
      size: 19,
      color: "#4a2c1c",
      isFixed: true,
    })
    const half = new Container({ children: [createPart(broken).view, label] })
    const whole = new Container({ children: [createPart(mended).view, name] })
    const sign = new Container({ children: [half, whole], y: 112 })
    const turning = new Container({ children: [createPart(frame).view, man] })
    const hung = new Container({ children: [turning, sign] })
    const wall = new Container({
      children: [hung, hers],
      x: MIDDLE.x,
      y: MIDDLE.y,
    })
    const view = new Container({ children: [wall] })
    return {
      view,
      draw(pose) {
        const { now, mouth: open, jolt, isEnded, side } = pose
        // What is written stays as it is, whichever way he looks.
        sign.scale.x = side
        // At the table there is less room beside him.
        const isAtTable = pose.guest.state === "supper"
        hers.position.set(
          (isAtTable ? -112 : -150) * side,
          isAtTable ? -66 : 14,
        )
        hers.scale.set((isAtTable ? 0.72 : 1) * side, isAtTable ? 0.72 : 1)
        // He has hung crooked for a hundred years, until he remembered.
        const crooked = isEnded ? 0 : 0.055
        hung.rotation =
          (crooked + 0.008 * Math.sin(now * 0.02)) * side +
          jolt * 0.12 * Math.sin(now * 0.7)
        hers.visible = isEnded
        half.visible = !isEnded
        whole.visible = isEnded
        const lean = Math.min(1, open * 0.6 + 0.4)
        man.scale.set(1 + lean * 0.07)
        man.position.set(lean * 7, 1.5 * Math.sin(now * 0.05))
        face.rotation = 0.03 * Math.sin(now * 0.041) + lean * 0.05
        face.x = lean * 5
        beard.rotation = 0.05 * Math.sin(now * 0.8) * open
        beard.y = 8 - open * 3
        beak.scale.set(1 + 0.04 * Math.sin(now * 0.06) + jolt * 0.15)
        eyes.draw(pose)
        mouth.draw(pose)
      },
    }
  },
}
