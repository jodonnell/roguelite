import { Container } from "pixi.js"
import { LIFTS_STEPS, LUMP_ASIDE, MAT } from "@/src/sim/furniture/lumpyMat"
import { mix } from "../between"
import { line, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { opalLight, secretLook } from "../secrets/opal"

const W = MAT.width / 2

/** Coir, with a border, and a fringe at both ends. */
const mat: Glass = [
  {
    points: [
      -W - 9,
      0,
      -W - 2,
      -6,
      -W - 8,
      -11,
      -W + 2,
      -13,
      W - 2,
      -13,
      W + 8,
      -11,
      W + 2,
      -6,
      W + 9,
      0,
    ],
    colors: ["#c8744c", "#a85a48", "#c8744c", "#dc9058"],
    isSharp: true,
    light: 0.98,
    outer: 4.4,
    inner: 2,
    cut: strips(0, 22),
    painted: {
      deep: "#5a2448",
      high: "#ffd8a0",
      round: 5,
      strokes: [line([-W + 10, -7, W - 10, -7], 2, { strength: 0.6 })],
    },
  },
]
/** What is under it, which has the same pattern, as the mat goes over it. */
const lump: Glass = [
  {
    points: [-34, -8, -25, -22, -12, -32, 2, -35, 15, -31, 27, -21, 34, -8],
    colors: ["#dc9058", "#c8744c", "#a85a48"],
    light: 1.05,
    outer: 4.4,
    inner: 2,
    cut: strips(0, 22),
    painted: {
      deep: "#5a2448",
      high: "#ffe0ac",
      round: 13,
      strokes: [wash([-24, -14, -10, -26], 8, 0.3)],
    },
  },
]

export const lumpyMat = secretLook({
  glasses: [mat, lump],
  create(piece) {
    const cloth = createPart(mat).view
    const bump = createPart(lump).view
    const view = new Container({ children: [bump, cloth] })
    view.position.set(piece.x, piece.y)
    let at = piece.vx * LUMP_ASIDE
    let was = at
    let up = 0
    return {
      view,
      step() {
        was = at
        at += (piece.vx * LUMP_ASIDE - at) * 0.14
        const isUp = piece.state === "lifted"
        up += ((isUp ? 1 : 0) - up) * 0.2
      },
      draw({ step }, alpha) {
        const time = step + alpha
        // It breathes, and now and then it turns over.
        const stirs = Math.max(0, Math.sin(time / 43)) ** 12
        bump.visible = piece.state === ""
        bump.position.set(
          mix(was, at, alpha) + Math.sin(time / 3) * stirs * 4,
          0,
        )
        bump.scale.set(1, 1 + Math.sin(time / 26) * 0.05 + stirs * 0.14)
        // One corner is folded back once somebody has looked.
        const lifts = Math.min(1, piece.spin / LIFTS_STEPS) * (1 - up)
        cloth.skew.y = -lifts * 0.1
        cloth.rotation = -up * 0.16
        cloth.y = -up * 8
      },
      lights: () => [opalLight(piece.x, piece.y - 20, 0.16, piece.steps, 220)],
    }
  },
})
