import { Container } from "pixi.js"
import { BASKET } from "@/src/sim/furniture/restlessLid"
import { line } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { GILT } from "../secrets/paint"
import { opalLight, secretLook } from "../secrets/opal"

const W = BASKET.width / 2
const H = BASKET.height
const LID = 20
const WICKER = { deep: "#5a2c4c", high: "#ffe2a8" } as const

/** Woven: each row goes over where the last went under. */
const basket: Glass = [
  {
    points: [
      -W + 5,
      -H + LID,
      W - 5,
      -H + LID,
      W - 15,
      -4,
      W - 24,
      0,
      -W + 24,
      0,
      -W + 15,
      -4,
    ],
    colors: ["#c89058", "#b47c4c", "#d8a468"],
    isSharp: true,
    light: 0.95,
    outer: 5,
    inner: 2,
    cut: (x, y) => {
      const row = Math.floor((y + H) / 19)
      return row * 9 + Math.floor((x + 200 + (row % 2) * 13) / 26)
    },
    painted: { ...WICKER, round: 14, hatch: 0.14 },
  },
]
/** It turns at the left end of it, which is 0. */
const lid: Glass = [
  {
    points: limb([W, -LID - 2, W, -LID - 10], [13, 9]),
    colors: ["#ffd564"],
    light: 0.95,
    outer: 3.6,
    painted: GILT,
  },
  {
    points: [
      -2,
      0,
      2,
      -LID + 4,
      W * 0.7,
      -LID,
      W * 1.3,
      -LID,
      2 * W - 2,
      -LID + 4,
      2 * W + 2,
      0,
    ],
    colors: ["#d8a468", "#c89058", "#e0b478"],
    isSharp: true,
    light: 1,
    outer: 5,
    inner: 2,
    cut: (x) => Math.floor(x / 27),
    painted: {
      ...WICKER,
      round: 8,
      strokes: [line([6, -9, 2 * W - 6, -9], 2, { strength: 0.6 })],
    },
  },
]
/** The dark under it, and who lives there. */
const inside: Glass = [
  {
    points: ellipse(0, -H + LID, W - 8, 24, 24),
    colors: ["#1c1038"],
    light: 0.5,
    outer: 3,
  },
  ...[-1, 1].flatMap((way) =>
    lampEye(
      {
        x: 14 + way * 13,
        y: -H + 9,
        size: 7.5,
        color: "#ffcf5c",
        high: "#fff6c4",
        inward: way < 0 ? 1 : -1,
        dark: "#1c1038",
      },
      "sly",
    ),
  ),
]

export const restlessLid = secretLook({
  glasses: [basket, lid, inside],
  create(piece) {
    const dark = createPart(inside).view
    const body = createPart(basket).view
    const top = createPart(lid).view
    top.position.set(-W, -H + LID)
    const view = new Container({ children: [dark, top, body] })
    view.position.set(piece.x, piece.y)
    let open = 0
    return {
      view,
      step({ step, hero }) {
        // It stays shut as long as somebody stands on it.
        const isHeld =
          Math.abs(hero.x - piece.x) < W + 20 &&
          Math.abs(hero.y - piece.y + H) < 4
        const peeps = Math.max(0, Math.sin(step / 27)) ** 3
        const wanted =
          piece.state === "open"
            ? 1.9
            : isHeld
              ? 0
              : peeps * (0.24 + piece.spin * 0.1)
        open += (wanted - open) * 0.3
      },
      draw({ step }, alpha) {
        top.rotation = -open
        dark.visible = open > 0.05
        dark.y = -Math.min(10, open * 30)
        // A landing on it has whoever is in there quite cross.
        const cross = piece.spin === 1 && piece.state !== "open" ? 1 : 0
        view.rotation = Math.sin((step + alpha) * 0.9) * 0.012 * cross
      },
      lights: () => [opalLight(piece.x, piece.y - H, 0.16, piece.steps, 220)],
    }
  },
})
