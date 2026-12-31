import { EYE_LIGHT, lampEye } from "@/src/draw/glass/gaze"
import { Container } from "pixi.js"
import { BACK_WIDTH } from "@/src/sim/furniture/moth"
import { placeOf } from "../between"
import { isWon } from "@/src/sim/room"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { oval } from "../things/shapes"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = BACK_WIDTH / 2
const FUR = ["#cdb48a", "#bda078", "#dcc49c", "#ad9070"]

/** It looks to the right. Its back is at 0, and flat enough to stand on. */
const body: Glass = [
  {
    points: [
      -W - 34,
      26,
      -W + 10,
      8,
      -10,
      6,
      40,
      8,
      40,
      58,
      -20,
      68,
      -W + 6,
      52,
    ],
    colors: FUR,
    light: 0.66,
    outer: 6,
    cut: (x) => Math.floor((x + 400) / 27),
  },
  {
    points: [20, 6, W - 16, 4, W, 26, W - 6, 62, 40, 76, 14, 50],
    colors: ["#eadcc0", "#dccaa8", "#f2e8d0"],
    light: 0.76,
    outer: 6,
    cut: (x, y) => Math.floor(x / 26) + (y > 36 ? 8 : 0),
  },
  ...[-1, 0, 1].map((i): Shape => ({
    points: [i * 40 - 6, 60, i * 40 + 6, 60, i * 40 + 12, 92, i * 40 + 2, 94],
    colors: ["#7a5a4c"],
    isSharp: true,
    light: 0.5,
    outer: 4,
  })),
  lip(-W, W),
]
/** With eyes like a pair of evening moons. */
const head: Glass = [
  {
    points: oval(26, 8, 40, 37),
    colors: ["#eadcc0", "#dccaa8"],
    light: 0.74,
    outer: 6,
    cut: (x) => (x < 24 ? 0 : 1),
  },
  ...lampEye(
    {
      x: 41,
      y: 2,
      size: 19,
      color: EYE_LIGHT,
      high: "#fff8c0",
      dark: "#3a2458",
      inward: 1,
    },
    "calm",
  ),
  {
    points: [48, 30, 60, 34, 52, 42, 40, 38],
    colors: ["#8a5a5a"],
    light: 0.5,
    outer: 3,
  },
]
/** A feeler like a fern. */
const feeler: Glass = [
  {
    points: [
      0, 0, 8, -34, 30, -64, 58, -78, 50, -58, 56, -48, 38, -44, 40, -30, 22,
      -28, 22, -12, 8, 4,
    ],
    colors: ["#b8905a", "#c8a068"],
    isSharp: true,
    light: 0.66,
    outer: 4.5,
    cut: (_, y) => Math.floor(-y / 22),
  },
]
/** A wing, joined at 0, and up and back from there. */
const wing = (scale: number, dark: number): Glass => [
  {
    points: [
      14, 8, 40, -110, 10, -236, -76, -300, -206, -286, -250, -214, -214, -104,
      -118, -20,
    ].map((v) => v * scale),
    colors: ["#8a6a9a", "#7a5c8c", "#9a78a8", "#6c5080"],
    light: 0.56 * dark,
    outer: 7,
    cut: (x, y) => {
      const turn = Math.floor((Math.atan2(y, x) + Math.PI) * 4.2)
      return turn + (Math.hypot(x, y) > 170 * scale ? 40 : 0)
    },
  },
  {
    points: oval(-112 * scale, -186 * scale, 58 * scale, 54 * scale, 14),
    colors: ["#e8b45a", "#d89c44"],
    light: 0.72 * dark,
    outer: 6,
    cut: (x) => (x < -112 * scale ? 0 : 1),
  },
  {
    points: oval(-108 * scale, -184 * scale, 26 * scale),
    colors: ["#3a2a6a"],
    light: 0.55 * dark,
    outer: 5,
  },
]
const near = wing(0.92, 1)
const far = wing(0.84, 0.72)

export const moth: FurnitureLook = withEyes({
  glasses: [body, head, feeler, near, far],
  create(piece) {
    const farWing = createPart(far).view
    // Once nobody is left to be fought, she shines like the lamp that she waits for.
    const halos = [near, body, head].map((glass) => createHalo(glass, 46))
    const [behindWing, behindTrunk, behindFace] = halos
    let shine = 0
    const nearWing = new Container({
      children: [behindWing, createPart(near).view],
    })
    const trunk = new Container({
      children: [behindTrunk, createPart(body).view],
    })
    const face = new Container({
      children: [behindFace, createPart(head).view],
    })
    for (const halo of halos) halo.tint = "#ffc46a"
    const feelers = [0, 1].map(() => createPart(feeler).view)
    farWing.position.set(26, 14)
    nearWing.position.set(4, 16)
    face.position.set(W - 30, -2)
    feelers.forEach((one, i) => one.position.set(W + 8 - i * 20, -26))
    const view = new Container({
      children: [farWing, nearWing, trunk, ...feelers, face],
    })
    let beat = 0
    let effort = 0
    let facing = 1
    let turned = 1
    return {
      view,
      step({ rooms, at }) {
        shine += (Number(isWon(rooms[at])) - shine) * 0.03
        const flies = piece.state === "flies"
        effort += (Number(flies) - effort) * 0.08
        beat += 0.05 + effort * 0.36
        if (Math.abs(piece.vx) > 0.8) facing = piece.vx > 0 ? 1 : -1
        turned += (facing - turned) * 0.16
      },
      draw(_, alpha) {
        const { x, y } = placeOf(piece, alpha)
        view.position.set(x, y)
        view.scale.x = Math.abs(turned) < 0.15 ? 0.15 * facing : turned
        // Slowly opened and shut while it rests, and wide strokes as it flies.
        const open = Math.sin(beat)
        for (const halo of halos) halo.alpha = shine * (0.5 + 0.12 * open)
        nearWing.scale.y = 0.78 + open * (0.12 + effort * 0.5)
        nearWing.rotation = -0.1 + open * (0.05 + effort * 0.2)
        farWing.scale.y = 0.8 + open * (0.1 + effort * 0.46)
        farWing.rotation = 0.2 + open * (0.05 + effort * 0.2)
        feelers.forEach((one, i) => {
          one.rotation = -0.2 + i * 0.35 + Math.sin(beat * 0.5 + i) * 0.1
        })
        face.y = -2 + Math.sin(beat * 0.5) * 2
      },
    }
  },
})
