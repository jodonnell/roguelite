import { Container } from "pixi.js"
import { KNIGHT } from "@/src/sim/furniture/politeKnight"
import { mix } from "../between"
import { strips } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const STEEL = ["#8f9cc8", "#a0acd4", "#808cb8"]
const DARK = ["#6a76a4", "#5c6896"]
/** Where it bends, and where its head sits. */
const HIP = -78
const NECK = -58

/** It looks to the right. The slab under it says that it stands here for good. */
const legs: Glass = [
  {
    points: box(-50, -13, 100, 15),
    colors: ["#7a5c8c", "#8a6a9a", "#6c5080"],
    isSharp: true,
    light: 0.6,
    outer: 4.6,
    cut: strips(0, 27),
  },
  ...[-1, 1].flatMap((way) => [
    {
      points: limb(
        [way * 13, HIP + 4, way * 17, -46, way * 17, -20],
        [12, 11, 9],
      ),
      colors: way < 0 ? DARK : STEEL,
      light: way < 0 ? 0.6 : 0.72,
      outer: 4,
      cut: (_: number, y: number) => Math.floor(y / 26) + 9,
    },
    {
      points: [
        way * 17 - 11,
        -12,
        way * 17 - 9,
        -26,
        way * 17 + 8,
        -26,
        way * 17 + 22,
        -12,
      ],
      colors: way < 0 ? DARK : STEEL,
      isSharp: true,
      light: 0.7,
      outer: 4,
    },
  ]),
]
/** Around the hip. */
const chest: Glass = [
  {
    points: [
      -27, 8, -31, -14, -34, -44, -18, -60, 18, -60, 35, -44, 30, -14, 25, 8,
    ],
    colors: STEEL,
    light: 0.74,
    outer: 5,
    cut: (x, y) => (x < 4 ? 0 : 1) + (y > -12 ? 4 : 0),
  },
  {
    points: limb([-28, -8, 0, -4, 28, -8], [4.5, 5, 4.5]),
    colors: ["#ffd564", "#ffc23e"],
    light: 0.9,
    outer: 3.4,
    cut: strips(0, 15),
  },
  {
    points: [6, -48, 24, -42, 20, -26, 10, -20, 2, -30],
    colors: OPAL,
    light: 0.98,
    outer: 3.4,
    cut: (x, y) => (x + y * 0.4 < 0 ? 0 : 1),
  },
]
/** Hangs from the shoulder. In a bow it is laid over the heart. */
const arm: Glass = [
  {
    points: limb([0, 0, 5, 22, 2, 46], [10, 9, 7]),
    colors: STEEL,
    light: 0.76,
    outer: 4,
    cut: (_, y) => Math.floor(y / 21) + 4,
  },
  {
    points: ellipse(2, 51, 9, 9, 12),
    colors: ["#a0acd4"],
    light: 0.8,
    outer: 4,
  },
]
const head: Glass = [
  {
    points: [-22, 2, -25, -20, -14, -38, 6, -41, 22, -28, 27, -10, 19, 4],
    colors: STEEL,
    light: 0.8,
    outer: 4.8,
    cut: (x) => (x < 2 ? 0 : 1),
  },
  // Nobody is in there, but somebody has left the light on.
  {
    points: [0, -22, 26, -19, 27, -13, 0, -12],
    colors: ["#ffe58a", "#fff0b0"],
    isSharp: true,
    light: 1.25,
    outer: 3.4,
    cut: strips(0, 11),
  },
]
/** A feather out of the top of the helmet, back from 0. */
const plume: Glass = [
  {
    points: [
      0, 2, -4, -20, -20, -33, -44, -30, -59, -11, -44, -14, -30, -12, -16, -2,
    ],
    colors: OPAL,
    light: 1,
    outer: 4,
    cut: (x, y) => Math.floor((x + y * 0.5) / 13) + 9,
  },
]

export const politeKnight = secretLook({
  glasses: [legs, chest, arm, head, plume],
  create(piece) {
    const farArm = createPart(arm).view
    const nearArm = createPart(arm).view
    const feather = createPart(plume).view
    feather.position.set(-8, -38)
    const helmet = new Container({ children: [feather, createPart(head).view] })
    helmet.position.set(2, NECK)
    farArm.position.set(22, -46)
    nearArm.position.set(-20, -46)
    const halo = createHalo(head, 34)
    halo.blendMode = "add"
    helmet.addChildAt(halo, 0)
    const top = new Container({
      children: [farArm, createPart(chest).view, helmet, nearArm],
    })
    top.y = HIP
    const view = new Container({ children: [createPart(legs).view, top] })
    view.position.set(piece.x, piece.y)
    let was = piece.turn
    let bow = piece.turn
    let side = piece.vx || 1
    let late = 0
    return {
      view,
      step() {
        was = bow
        // It stays down when it gives something, until that is out.
        const isUp = piece.state === "gives" && piece.steps > 70
        bow += ((isUp ? 0 : piece.turn) - bow) * 0.35
        late += (bow - late) * 0.09
        side += ((piece.vx || side) - side) * 0.2
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const down = mix(was, bow, alpha)
        view.scale.x = Math.abs(side) < 0.12 ? 0.12 : side
        top.rotation = down * 0.92
        helmet.rotation = down * 0.38 + Math.sin(time / 60) * 0.02
        nearArm.rotation = -down * 1.7 - 0.06
        farArm.rotation = down * 0.9 + 0.08
        feather.rotation = (late - down) * 1.4 + Math.sin(time / 33) * 0.06
        halo.tint = opalTint(time)
        halo.alpha = piece.state === "gives" ? 0.4 : down * 0.2
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - KNIGHT.height,
          0.14 + piece.turn * 0.5,
          piece.steps,
          330,
        ),
      ],
    }
  },
})
