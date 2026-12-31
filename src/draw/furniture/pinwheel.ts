import { Container } from "pixi.js"
import { PINWHEEL } from "@/src/sim/furniture/pinwheel"
import { mix } from "../between"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { line } from "../glass/brush"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const R = PINWHEEL.reach
const SAILS = 5

const stick: Glass = [
  {
    points: limb([-3, 3, 2, -60, 0, -PINWHEEL.high], [5.5, 4, 3.4]),
    colors: ["#c9963a", "#dcae54"],
    light: 1,
    outer: 4,
    painted: { ...GILT, round: 5 },
  },
  {
    points: [-28, 4, -20, -9, -4, -14, 14, -9, 24, 4],
    colors: ["#8a6a9a", "#7a5c8c"],
    light: 0.8,
    outer: 4,
    painted: PLINTH,
  },
]
/** Paper folded to the middle: each sail has a light side and a dark one. */
const sails: Glass = [
  ...Array.from({ length: SAILS }, (_, i) => {
    const at = (far: number, turn: number) => {
      const way = turn + (i * Math.PI * 2) / SAILS
      return [Math.cos(way) * far, Math.sin(way) * far]
    }
    return [
      {
        points: [
          0,
          0,
          ...at(R * 0.66, -0.12),
          ...at(R, 0.36),
          ...at(R * 0.5, 0.62),
        ],
        colors: [OPAL[i % OPAL.length]],
        isSharp: true,
        light: 1.15,
        outer: 3.6,
        painted: {
          ...MILK,
          strokes: [
            line([...at(9, 0.2), ...at(R * 0.7, 0.2)], 2, { strength: 0.5 }),
          ],
        },
      },
      {
        points: [
          0,
          0,
          ...at(R * 0.5, 0.62),
          ...at(R, 0.36),
          ...at(R * 0.8, 0.84),
        ],
        colors: [["#7a9ce0", "#c07ac0", "#58b0a8", "#d8a24c", "#8a70d0"][i]],
        isSharp: true,
        light: 0.95,
        outer: 3.6,
        painted: { round: 9 },
      },
    ]
  }).flat(),
  {
    points: ellipse(0, 0, 7, 7, 12),
    colors: ["#ffd564"],
    light: 1.1,
    outer: 3.4,
    painted: GILT,
  },
]

export const pinwheel = secretLook({
  glasses: [stick, sails],
  create(piece) {
    const halo = createHalo(sails, 30)
    halo.blendMode = "add"
    const wheel = createPart(sails).view
    const head = new Container({ children: [halo, wheel] })
    head.y = -PINWHEEL.high
    const view = new Container({ children: [createPart(stick).view, head] })
    view.position.set(piece.x, piece.y)
    let was = piece.turn
    let shown = piece.turn
    return {
      view,
      step() {
        was = shown
        shown = piece.turn
      },
      draw({ step }, alpha) {
        const time = step + alpha
        // It is never quite still, as there is always some draft in a castle.
        const idle = Math.sin(time / 50 + piece.id) * 0.09
        head.rotation = mix(was, shown, alpha) + idle
        view.rotation = Math.min(0.05, piece.spin * 0.12) * Math.sin(time * 0.9)
        halo.tint = opalTint(time + piece.x)
        halo.alpha = Math.min(0.46, piece.spin * 1.5)
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - PINWHEEL.high,
          0.15 + piece.spin * 1.6,
          piece.steps,
          320,
        ),
      ],
    }
  },
})
