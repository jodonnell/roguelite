import { Container } from "pixi.js"
import { HONEST_BOX } from "@/src/sim/furniture/honestBox"
import { line, ring, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint } from "../secrets/opal"
import { createSpring } from "../spring"
import type { FurnitureLook } from "./figure"

const W = HONEST_BOX.width / 2
const H = HONEST_BOX.height
const WOOD = ["#9a5c4c", "#aa6c58", "#8a5044", "#b47a60"]

/** Two hands are carved on it, one that gives and one that takes. They look alike. */
const chest: Glass = [
  {
    points: [-W + 8, 0, -W, -H + 34, W, -H + 34, W - 8, 0],
    colors: WOOD,
    isSharp: true,
    light: 0.88,
    outer: 6,
    inner: 2.6,
    cut: (x, y) => Math.floor((y + 200) / 37) * 7 + Math.floor((x + W) / 64),
    painted: {
      ...PLINTH,
      high: "#ffd8a8",
      round: 10,
      strokes: [wash([-W + 16, -8, W - 16, -8], 12, 0.4)],
    },
  },
  ...[-1, 1].map((way) => ({
    points: limb([way * (W - 22), -2, way * (W - 17), -H + 36], [9]),
    colors: ["#e8b04c", "#f4c464"],
    light: 0.96,
    outer: 4,
    inner: 1.8,
    cut: (_: number, y: number) => Math.floor((y + 200) / 24),
    painted: GILT,
  })),
  ...[-1, 1].map((way) => ({
    points: [
      way * 8,
      -34,
      way * 22,
      -44,
      way * 44,
      -48,
      way * 58,
      -42,
      way * 60,
      -30,
      way * 46,
      -22,
      way * 24,
      -22,
    ],
    colors: ["#f0c890"],
    light: 0.98,
    outer: 3.6,
    painted: {
      ...GILT,
      strokes: [
        line([way * 14, -33, way * 34, -36], 2.6),
        line([way * 16, -28, way * 36, -30], 2.6),
      ],
    },
  })),
]
const lid: Glass = [
  {
    points: [
      -W - 6,
      0,
      -W - 4,
      -18,
      -W + 18,
      -38,
      -30,
      -46,
      30,
      -46,
      W - 18,
      -38,
      W + 4,
      -18,
      W + 6,
      0,
    ],
    colors: WOOD,
    light: 0.94,
    outer: 6,
    inner: 2.6,
    cut: (x) => Math.floor((x + W + 10) / 40),
    painted: { ...PLINTH, high: "#ffd8a8", round: 14 },
  },
  {
    points: limb(ring(0, -10, 17, 17, 0, Math.PI * 2), [5]),
    colors: ["#ffd564"],
    light: 1.1,
    outer: 3.4,
    painted: GILT,
  },
]
const within: Glass = [
  {
    points: box(-W + 8, -26, 2 * W - 16, 30),
    colors: OPAL,
    isSharp: true,
    light: 1.3,
    outer: 3,
    inner: 1.8,
    cut: fan(0, 60, 40),
    painted: MILK,
  },
]
/** Something in a cloth, for somebody who isn't born yet. */
const parcel: Glass = [
  {
    points: ellipse(0, -18, 28, 20, 22),
    colors: ["#7c9cd8", "#94b2e8", "#6c8ac8"],
    light: 1,
    outer: 4.4,
    inner: 2,
    cut: fan(0, -36, 11),
    painted: MILK,
  },
  {
    points: [-18, -58, -5, -40, 0, -52, 6, -40, 20, -56, 9, -34, -8, -34],
    colors: ["#94b2e8"],
    light: 1.05,
    outer: 3.6,
    painted: MILK,
  },
]

export const honestBox: FurnitureLook = {
  glasses: [chest, lid, within, parcel],
  create(piece, run) {
    const inner = createPart(within).view
    const shine = createHalo(within, 44)
    shine.blendMode = "add"
    const cover = createPart(lid).view
    const left = createPart(parcel).view
    for (const one of [inner, shine]) one.y = -H + 34
    const view = new Container({
      children: [shine, inner, left, createPart(chest).view, cover],
    })
    view.position.set(piece.x, piece.y)
    const open = createSpring(0, { stiffness: 0.08, damping: 0.8 })
    return {
      view,
      step() {
        const isOpen = piece.state === "open" || piece.state === "waits"
        open.step(isOpen ? 1 : piece.state === "shut" ? 0 : 0.16)
      },
      draw({ step, hidden }, alpha) {
        const time = step + alpha
        const part = open.now()
        cover.position.set(-part * 12, -H + 38 - part * 34)
        cover.rotation = -part * 0.34 + Math.sin(time / 52) * 0.006
        left.visible = !!hidden.lore?.box && part > 0.3
        left.position.set(24, -H + 40 - part * 8)
        inner.scale.y = Math.max(0.1, part)
        shine.scale.set(1, Math.max(0.3, part * 1.3))
        shine.tint = opalTint(time)
        shine.alpha = 0.25 + part * 0.5
      },
      lights: () => [
        opalLight(piece.x, piece.y - H, 0.5 + open.now() * 0.4, run.step, 460),
      ],
    }
  },
}
