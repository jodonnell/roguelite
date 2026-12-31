import { Container } from "pixi.js"
import { OSBERTS } from "@/src/sim/furniture/osbertsDoor"
import { line, ring, spot, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { EYE_LIGHT, lampEye } from "../glass/gaze"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint } from "../secrets/opal"
import type { FurnitureLook } from "./figure"

const { width, height } = OSBERTS
const W = width / 2

/** He has made it of what was there: a table, a shutter and a bit of a harp. */
const planks: Glass = [
  {
    points: [
      -W + 6,
      0,
      -W + 2,
      -height + 34,
      -20,
      -height + 12,
      26,
      -height + 6,
      W - 4,
      -height + 28,
      W - 6,
      0,
    ],
    colors: ["#a86c50", "#6c84a8", "#b89460", "#7c6a9c"],
    isSharp: true,
    light: 0.9,
    outer: 6,
    inner: 2.8,
    cut: (x, y) =>
      Math.floor((x + W + Math.sin(y / 60) * 4) / 27) + (y < -104 ? 11 : 0),
    painted: {
      ...PLINTH,
      high: "#ffe0b8",
      strokes: [
        // The signature: two, one, three
        ...[-34, -26, -4, 16, 24, 32].map((x) =>
          line([x, -148, x + 1, -124], 4),
        ),
        spot(ring(36, -84, 7), "light"),
      ],
    },
  },
]
const hollow: Glass = [
  {
    points: [
      -W + 2,
      0,
      -W - 4,
      -height + 32,
      -22,
      -height + 4,
      28,
      -height - 2,
      W + 2,
      -height + 24,
      W,
      0,
    ],
    colors: OPAL,
    isSharp: true,
    light: 1.2,
    outer: 6,
    inner: 2.4,
    cut: fan(0, -86, 9, [46]),
    painted: MILK,
  },
]
export const osbertsGlasses = [planks, hollow]

/** The door that he has put in, on both sides of the wall. */
export const createOsbertsDoor = () => {
  const leaf = createPart(planks).view
  leaf.pivot.x = -W + 4
  leaf.position.x = -W + 4
  const shine = createHalo(hollow, 40)
  shine.blendMode = "add"
  const view = new Container({
    children: [shine, createPart(hollow).view, leaf],
  })
  return {
    view,
    draw(open: number, time: number) {
      leaf.scale.x = 1 - open * 0.8
      leaf.skew.y = -open * 0.14
      shine.tint = opalTint(time)
      shine.alpha = 0.2 + open * 0.6 + 0.05 * Math.sin(time / 34)
    },
  }
}

export const osbertsDoor: FurnitureLook = {
  glasses: osbertsGlasses,
  create(piece) {
    const door = createOsbertsDoor()
    door.view.position.set(piece.x, piece.y)
    return {
      view: door.view,
      draw: ({ step }, alpha) => door.draw(piece.turn, step + alpha),
      lights: () => [
        opalLight(piece.x, piece.y - 90, 0.5 + piece.turn, piece.steps),
      ],
    }
  },
}

const SKIN = { deep: "#8c4c78", high: "#fff0d8", round: 10, hatch: 0.1 }
const COAT = { deep: "#2c2458", high: "#b8b0e8", round: 14, hatch: 0.16 }
/** He is long and flat, from all the years between two walls. */
const coat: Glass = [
  {
    points: [
      -30, 0, -36, -60, -30, -130, -16, -158, 16, -158, 30, -130, 36, -60, 32,
      0,
    ],
    colors: ["#5c6ca8", "#6878b4", "#50609c", "#7484c0"],
    light: 0.94,
    outer: 5.5,
    inner: 2.4,
    cut: (x, y) => Math.floor((x + 40) / 26) + Math.floor((y + 200) / 50) * 5,
    painted: {
      ...COAT,
      strokes: [
        line([0, -150, 1, -14], 3),
        ...[-120, -92, -64].map((y) => spot(ring(9, y, 4), "light")),
        wash([-24, -8, 0, -4, 26, -8], 12, 0.5),
      ],
    },
  },
]
const head: Glass = [
  {
    points: [
      -24, 0, -28, -26, -24, -62, -10, -80, 12, -80, 26, -60, 28, -26, 22, 0,
    ],
    colors: ["#f0c09c", "#f6ccaa"],
    light: 1,
    outer: 5,
    inner: 2,
    cut: (_, y) => (y > -26 ? 1 : 0),
    painted: SKIN,
  },
  {
    // A beard down to the belt, as there was nobody to tell him
    points: [
      -28, -26, -12, -16, 4, -20, 26, -26, 30, 6, 18, 44, 6, 78, 0, 62, -10, 82,
      -20, 44, -32, 8,
    ],
    colors: ["#dcd8ec", "#ece8f8", "#ccc8e0"],
    light: 1,
    outer: 5,
    inner: 2.2,
    cut: fan(0, -50, 26),
    painted: { ...MILK, round: 10 },
  },
  {
    points: ellipse(6, -30, 11, 9, 16),
    colors: ["#e89888"],
    light: 1,
    outer: 3.4,
    painted: SKIN,
  },
  {
    // The cobweb on his head is his best hat.
    points: [
      -30, -62, -16, -92, 0, -84, 18, -94, 30, -60, 14, -70, 0, -66, -14, -70,
    ],
    colors: ["#c8d0ec"],
    light: 0.96,
    outer: 4,
    inner: 1.6,
    cut: fan(0, -104, 20, [24]),
    painted: MILK,
  },
]
const looks = { size: 8, color: EYE_LIGHT, high: "#fff8c0", dark: "#3c2450" }
const eyes = lampEye({ ...looks, x: -10, y: -46, inward: 1 }, "wide")
const other = lampEye({ ...looks, x: 16, y: -46, inward: -1 }, "wide")
const arm: Glass = [
  {
    points: limb([0, 0, 6, 30, 30, 48], [9, 8, 7]),
    colors: ["#5c6ca8", "#6878b4"],
    light: 0.98,
    outer: 4.6,
    inner: 2,
    cut: (_, y) => (y > 26 ? 1 : 0),
    painted: COAT,
  },
  {
    points: ellipse(38, 52, 10, 9, 16),
    colors: ["#f0c09c"],
    light: 1,
    outer: 3.6,
    painted: { ...GILT, deep: "#8c4c78" },
  },
]

/** Osbert. He was told that nobody would ever look here. */
export const osbert: FurnitureLook = {
  glasses: [coat, head, eyes, other, arm],
  create(piece) {
    const face = new Container({
      children: [
        createPart(head).view,
        createPart(eyes).view,
        createPart(other).view,
      ],
    })
    face.position.y = -150
    const hands = [-1, 1].map((way) => {
      const one = createPart(arm).view
      one.position.set(way * 24, -136)
      one.scale.x = way
      return one
    })
    const body = new Container({
      children: [createPart(coat).view, face, ...hands],
    })
    const view = new Container({ children: [body] })
    view.position.set(piece.x, piece.y)
    let turn = -1
    return {
      view,
      step() {
        turn += ((piece.vx || -1) - turn) * 0.12
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const age = piece.steps + alpha
        // First he freezes. Then he throws up his hands, as he has been found.
        const joy = Math.min(1, Math.max(0, (age - 40) / 12))
        const calm = Math.min(1, Math.max(0, (age - 170) / 40))
        const up = joy * (1 - calm)
        body.scale.x = Math.abs(turn) < 0.2 ? 0.2 * Math.sign(turn || 1) : turn
        body.y = -Math.abs(Math.sin(age / 9)) * 20 * up
        body.scale.y = 1 + Math.sin(time / 40) * 0.008
        face.rotation = Math.sin(time / 47) * 0.05
        face.y = -150 + Math.sin(time / 40) * 1.4
        hands.forEach((one, i) => {
          const wave = Math.sin(time / 6 + i) * 0.2 * up
          one.rotation =
            (i ? -1 : 1) * (2.1 * up + 0.05 * Math.sin(time / 36)) + wave
        })
      },
    }
  },
}
