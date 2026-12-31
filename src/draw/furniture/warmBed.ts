import { Container } from "pixi.js"
import { BED, SINKS_BY } from "@/src/sim/furniture/warmBed"
import { line } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, box, ellipse } from "../glass/shapes"
import { MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const W = BED.width / 2
const H = BED.height
const TIMBER = ["#6a4a78", "#785686", "#5e406c"]

const board: Glass = [
  {
    points: arch(0, 0, 38, 158),
    colors: TIMBER,
    light: 0.72,
    outer: 5.5,
    inner: 2.4,
    cut: (_, y) => Math.floor(y / 40),
    painted: { ...PLINTH, round: 8 },
  },
]
const foot: Glass = [
  {
    points: arch(0, 0, 30, 88),
    colors: TIMBER,
    light: 0.72,
    outer: 5.5,
    inner: 2.4,
    cut: (_, y) => Math.floor(y / 34),
    painted: { ...PLINTH, round: 8 },
  },
]
const frame: Glass = [
  {
    points: box(-W, -26, W * 2, 18),
    colors: TIMBER,
    isSharp: true,
    light: 0.68,
    outer: 5,
    inner: 2.2,
    cut: (x) => Math.floor((x + W) / 64),
    painted: { ...PLINTH, round: 5 },
  },
]
/** Patches of all that the family once wore, and opal between them. */
const PATCHES = ["#c87898", "#7c9cd0", "#e0b070", "#84b898", "#a888d0"]
const quilt: Glass = [
  {
    points: [
      -W + 34,
      -14,
      -W + 30,
      -H + 16,
      -W + 66,
      -H + 3,
      -40,
      -H,
      30,
      -H,
      78,
      -H + 2,
      W - 18,
      -H + 10,
      W - 6,
      -14,
      W - 34,
      -6,
      W - 62,
      -14,
      28,
      -6,
      0,
      -14,
      -30,
      -6,
      -58,
      -14,
    ],
    colors: [...PATCHES, OPAL[0], OPAL[4]],
    light: 1,
    outer: 5.5,
    inner: 2.6,
    cut: (x, y) =>
      Math.floor((x + W) / 34) * 5 + Math.floor((y + 90 + x * 0.04) / 26),
    painted: {
      ...PLINTH,
      high: "#fff0f4",
      round: 14,
      strokes: [
        ...[-68, -34, 0, 34, 68].map((x) =>
          line([x + 1, -H + 10, x + 3, -20], 2.4, { strength: 0.6 }),
        ),
      ],
    },
  },
]
const pillow: Glass = [
  {
    points: ellipse(-W + 46, -H - 9, 42, 17, 24),
    colors: ["#f2ead8", "#fffaf0"],
    light: 1,
    outer: 5,
    inner: 2,
    // The dent of a head that isn't there
    cut: (x, y) => (y > -H - 10 + Math.abs(x + W - 46) * 0.2 ? 1 : 0),
    painted: { ...MILK, round: 8 },
  },
]

export const warmBed = secretLook({
  glasses: [board, foot, frame, quilt, pillow],
  create(piece) {
    const head = createPart(board).view
    head.x = -W + 4
    const end = createPart(foot).view
    end.x = W - 6
    const cover = createPart(quilt).view
    const cushion = createPart(pillow).view
    const shine = createHalo(quilt, 34)
    shine.blendMode = "add"
    const view = new Container({
      children: [shine, head, cushion, createPart(frame).view, cover, end],
    })
    view.position.set(piece.x, piece.y)
    let sunk = 0
    return {
      view,
      step: () => void (sunk = piece.turn),
      draw({ step }, alpha) {
        const time = step + alpha
        // In for long, and out for longer
        const breath = Math.sin(time / 44 + Math.sin(time / 44) * 0.4)
        const deep = sunk * SINKS_BY
        cover.scale.y = 1 + breath * 0.045 - deep / H
        cover.scale.x = 1 + sunk * 0.03
        cushion.y = deep * 0.3 - breath * 0.8
        cushion.rotation = 0
        shine.tint = opalTint(time)
        shine.alpha = 0.16 + breath * 0.07 + sunk * 0.6
      },
      lights: () => [
        opalLight(piece.x, piece.y - H, 0.24 + sunk * 0.6, piece.steps, 320),
      ],
    }
  },
})
