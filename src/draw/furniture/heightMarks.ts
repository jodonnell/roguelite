import { Container, Graphics } from "pixi.js"
import { TALLEST } from "@/src/sim/furniture/heightMarks"
import { line, ring, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"

const HALF = 17
const HIGH = TALLEST + 34

/** The children, and how tall each was. The last of them has been very proud since. */
const MARKS = [70, 96, 112, 141, 158, 186, 214, 238] as const
const CHALKS = ["#8ee6d0", "#ffd98a", "#f0a8dc", "#a8c0ff"] as const

const post: Glass = [
  {
    points: box(-HALF, -HIGH, 2 * HALF, HIGH),
    colors: ["#b8785a", "#a86a50", "#c48664"],
    isSharp: true,
    light: 0.95,
    outer: 5,
    inner: 2.4,
    cut: (_, y) => Math.floor(-y / 86),
    painted: {
      ...TIMBER,
      strokes: [
        line([-7, -8, -5, -120, -8, -230], 2, { strength: 0.5 }),
        line([8, -40, 6, -170, 9, -300], 2, { strength: 0.5 }),
        wash([-12, -10, -12, -HIGH + 10], 8, 0.35),
        ...MARKS.map((high) =>
          line([-HALF + 3, -high, 0, -high + 1, HALF - 3, -high], 3.4),
        ),
      ],
    },
  },
  {
    points: box(-HALF - 9, -12, 2 * HALF + 18, 14),
    colors: ["#a86a50"],
    isSharp: true,
    light: 0.85,
    outer: 4.5,
    painted: TIMBER,
  },
  // Each has a tag of its own beside its line, as none of them could write yet.
  ...MARKS.map((high, i) => ({
    points:
      i % 2
        ? ellipse((i % 4 < 2 ? 1 : -1) * 31, -high, 9, 9, 12)
        : [-11, 0, 0, -11, 11, 0, 0, 11].map((value, at) =>
            at % 2 ? value - high : value + (i % 4 < 2 ? 1 : -1) * 31,
          ),
    colors: [CHALKS[i % CHALKS.length]],
    isSharp: i % 2 === 0,
    light: 1.02,
    outer: 3.4,
    painted: {
      strokes: [
        line(ring((i % 4 < 2 ? 1 : -1) * 31, -high, 3.4), 2, {
          strength: 0.6,
        }),
      ],
    },
  })),
]
/** The highest of them, around 0. Nobody ever got there. */
const crown: Glass = [
  {
    points: box(-HALF - 13, -4, 2 * HALF + 26, 9),
    colors: ["#ffd564", "#ffc23e"],
    isSharp: true,
    light: 1.05,
    outer: 4,
    painted: GILT,
  },
  {
    points: [-19, -4, -24, -26, -10, -14, 0, -32, 10, -14, 24, -26, 19, -4],
    colors: OPAL,
    isSharp: true,
    light: 1.25,
    outer: 4,
    inner: 2,
    cut: (x) => Math.floor((x + 40) / 13),
    painted: MILK,
  },
]

export const heightMarks = secretLook({
  glasses: [post, crown],
  create(piece) {
    const halo = createHalo(crown, 34)
    halo.blendMode = "add"
    const top = new Container({ children: [halo, createPart(crown).view] })
    top.y = -TALLEST
    const chalk = new Graphics()
      .moveTo(-46, 1)
      .lineTo(-6, -2)
      .lineTo(20, 1)
      .lineTo(48, -1)
      .stroke({ color: "#1c1040", width: 9, cap: "round" })
      .moveTo(-46, 1)
      .lineTo(-6, -2)
      .lineTo(20, 1)
      .lineTo(48, -1)
      .stroke({ color: "#fffbe8", width: 5, cap: "round" })
    const view = new Container({
      children: [createPart(post).view, top, chalk],
    })
    view.position.set(piece.x, piece.y)
    let fresh = 0
    return {
      view,
      told({ what }) {
        if (what === "chalks" || what === "grown") fresh = 1
      },
      step() {
        fresh *= 0.94
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isGrown = piece.state === "grown"
        chalk.visible = piece.turn > 0
        chalk.y = -piece.turn
        chalk.scale.set(1 + fresh * 0.35, 1 + fresh * 0.8)
        // The crown goes up by the width of a finger, and is worn there.
        const hop = isGrown
          ? Math.sin(Math.min(1, piece.steps / 30) * Math.PI) * 26 + 6
          : 0
        top.y = -TALLEST - hop
        top.rotation = isGrown
          ? Math.sin(piece.steps * 0.25) * 0.2 * Math.exp(-piece.steps / 30)
          : 0
        halo.tint = opalTint(time)
        halo.alpha = isGrown ? 0.65 : 0.34 + Math.sin(time / 27) * 0.12
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - TALLEST,
          piece.state === "grown" ? 0.6 : 0.36,
          piece.steps,
          320,
        ),
      ],
    }
  },
})
