import { Container } from "pixi.js"
import { pane, starOf } from "../finds/look"
import { fan, strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { words } from "../words"
import { createEyes, createMouth } from "./face"
import type { FolkLook } from "./figure"

const GILT = ["#e8b04a", "#ffcf6a", "#d09a3a", "#ffdc8a"]
const SKIN = ["#ffd0a8", "#ffc498"]
const WHITE = ["#f4f2ff", "#dcdcf4"]
/** The middle of the frame, and half of its sizes. */
const MIDDLE = { x: 0, y: -246 }
const HALF = { x: 76, y: 96 }

/** A frame with a scroll at each corner, which nobody ordered. */
const frame: Glass = [
  pane(
    Array.from({ length: 48 }, (_, i) => {
      const turn = (i / 48) * Math.PI * 2
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
      // Rather square, with bumps
      const far = 1 / Math.max(Math.abs(cos), Math.abs(sin)) ** 0.82
      const bump = 1 + (i % 4 === 0 ? 0.07 : i % 2 ? 0 : 0.03)
      return [cos * HALF.x * far * bump, sin * HALF.y * far * bump]
    }).flat(),
    GILT,
    { cut: fan(0, 0, 28), light: 1.1, outer: 5.4, inner: 2.6 },
  ),
  pane(ellipse(0, 2, 58, 77), ["#3a5a58", "#2f4c50", "#446660"], {
    cut: strips(0.5, 34),
    light: 0.7,
    outer: 5,
    inner: 2,
  }),
]
const bust: Glass = [
  pane(
    [-54, 62, -50, 26, -28, 8, 26, 8, 48, 26, 53, 62, 20, 72, -22, 72],
    ["#7a5ad8", "#8c6cec", "#6a4cc4"],
    { cut: strips(0.1, 26), light: 1.15, outer: 4.6, inner: 2.2 },
  ),
  // A ruff that was in fashion for one summer
  pane(
    starOf(2, 12, 36, 27, 13).map((at, i) => (i % 2 ? 12 + (at - 12) * 0.5 : at)),
    WHITE,
    { cut: fan(2, 12, 13), light: 1.3, outer: 3.6, inner: 1.8 },
  ),
] // prettier-ignore
const head: Glass = [
  pane(
    [
      -38, 2, -44, -22, -34, -46, -8, -56, 20, -52, 36, -36, 34, -18, 10, -30,
      -18, -20, -24, 6,
    ],
    WHITE,
    { cut: fan(0, -10, 10), light: 1.25, outer: 4.4, inner: 2 },
  ),
  pane(
    [-26, -18, -10, -34, 18, -36, 34, -18, 34, 6, 18, 22, -10, 22, -25, 6],
    SKIN,
    { cut: strips(0.6, 34), light: 1.25, outer: 4.4, inner: 1.6 },
  ),
  pane(ellipse(-22, -2, 7, 9), SKIN[1], { outer: 3 }),
]
/** It is the largest thing in the family. */
const nose: Glass = [
  pane([-4, -14, 8, -12, 28, 4, 30, 14, 16, 18, -2, 12], "#ffb48c", {
    light: 1.3,
    outer: 4,
  }),
]
const whiskers: Glass = [
  pane(
    [
      0, -4, 18, -5, 36, 2, 48, 16, 30, 14, 14, 10, 0, 8, -16, 12, -34, 18,
      -46, 10, -30, 0, -16, -5,
    ],
    WHITE,
    { cut: strips(0, 13), light: 1.35, outer: 3.8, inner: 1.6 },
  ),
] // prettier-ignore
const elbow: Glass = [
  pane(limb([-22, -4, 6, 5, 36, -2], [12, 11, 9]), ["#7a5ad8", "#8c6cec"], {
    cut: strips(0, 26),
    outer: 4.4,
    inner: 2,
  }),
  pane(limb([32, -5, 40, 1], [11, 11]), WHITE[0], { outer: 3, light: 1.3 }),
  pane(ellipse(52, 0, 11, 8.6), SKIN[0], { outer: 3.4, light: 1.25 }),
]
const broken: Glass = [
  pane([-34, -15, 62, -15, 62, 15, -40, 15, -31, 6, -42, 0, -30, -6], [
    "#ffd87c",
  ], { isSharp: true, light: 1.15, outer: 4 }),
] // prettier-ignore
const mended: Glass = [
  pane(box(-88, -15, 176, 30), "#ffd87c", {
    isSharp: true,
    light: 1.15,
    outer: 4,
  }),
]
/** She has the nose, and a sword. */
const wife: Glass = [
  pane(ellipse(0, 0, 41, 51), GILT, {
    cut: fan(0, 0, 18),
    outer: 4.6,
    inner: 2.2,
  }),
  pane(ellipse(0, 0, 31, 41), ["#5a3a78", "#4c3068"], {
    cut: strips(0.4, 24),
    light: 0.8,
    outer: 3.4,
    inner: 1.6,
  }),
  pane(
    limb([18, 34, 22, -28], [3, 2]),
    "#eef6ff",
    { light: 1.4, outer: 2.6 },
  ),
  pane([-26, 36, -20, 14, 8, 12, 17, 32, 4, 39, -12, 40], "#48c4b0", {
    outer: 3.4,
  }),
  pane(ellipse(-4, -12, 20, 20), "#8a4a34", { outer: 3.4 }),
  pane(ellipse(-2, -4, 13, 16), SKIN[0], { outer: 3, light: 1.25 }),
  pane([3, -10, 20, 3, 6, 5], "#ffb48c", { outer: 2.6, light: 1.3 }),
  pane(limb([-6, -9, 0, -9], [2, 2]), "#1a1030", { outer: 0, light: 0.4 }),
] // prettier-ignore

const letter: Glass = [
  pane(
    [-76, -46, 76, -50, 78, 50, -74, 52],
    ["#fff2d4", "#ffe8bc", "#fff8e6"],
    {
      isSharp: true,
      cut: (x, y) => (y < -Math.abs(x) * -0.72 - 44 ? 0 : x < 0 ? 1 : 2),
      light: 1.3,
    },
  ),
  pane(limb([-72, -44, 0, 14, 72, -46], [3, 3]), "#c8a878", { outer: 3 }),
  pane(starOf(0, 12, 26, 20, 9), "#8c6cec", { light: 1.2, outer: 6 }),
  pane([-6, 2, 4, 2, 13, 14, 4, 18, -6, 16], "#e0d4ff", { outer: 0 }),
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
