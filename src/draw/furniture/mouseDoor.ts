import { Container } from "pixi.js"
import { line, ring, spot } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, ellipse } from "../glass/shapes"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

/** The skirting has been gnawed, sanded, and given a coat of paint. */
const board: Glass = [
  {
    points: [
      -112, 0, -108, -34, -60, -36, -44, -76, -20, -92, 20, -92, 44, -76, 60,
      -36, 108, -34, 112, 0,
    ],
    colors: ["#6a4c48", "#785850", "#5c4242"],
    isSharp: true,
    light: 0.62,
    outer: 5,
    inner: 2.2,
    cut: (x, y) => (y < -36 ? 30 : 0) + Math.floor((x + 120) / 44),
    painted: { ...PLINTH, high: "#e8c0a0", round: 6 },
  },
]
/** Its door stands open, as they never expect anybody. */
const leaf: Glass = [
  {
    points: [0, 0, 0, -56, 12, -54, 24, -42, 26, 4],
    colors: ["#4c9c8c", "#5cac9c"],
    light: 0.98,
    outer: 4,
    inner: 1.8,
    cut: (x) => Math.floor(x / 13),
    painted: { ...PLINTH, strokes: [spot(ring(19, -22, 3), "light")] },
  },
]
const rim: Glass = [
  {
    points: arch(0, 0, 58, 58),
    colors: ["#e8b850"],
    light: 0.95,
    outer: 4,
    painted: GILT,
  },
]
const room: Glass = [
  {
    points: arch(0, 0, 44, 50),
    colors: ["#ffd98c", "#ffe6b0", ...OPAL.slice(0, 2)],
    light: 1.35,
    outer: 3.4,
    inner: 1.8,
    cut: (x, y) => (y > -12 ? 3 : 0) + (x < 0 ? 0 : 1),
    painted: MILK,
  },
]
/** Somebody has wiped very small feet on it. */
const mat: Glass = [
  {
    points: ellipse(0, -2, 38, 6, 20),
    colors: ["#c86c84", "#d88098"],
    light: 0.95,
    outer: 3.4,
    inner: 1.6,
    cut: (x) => Math.floor((x + 40) / 16),
    painted: { ...PLINTH, strokes: [line([-24, -2, 24, -2], 2)] },
  },
]

export const mouseDoor = secretLook({
  glasses: [board, leaf, rim, room, mat],
  create(piece) {
    const shine = createHalo(room, 40)
    shine.blendMode = "add"
    const open = createPart(leaf).view
    open.position.set(24, 0)
    const hole = new Container({
      children: [shine, createPart(rim).view, createPart(room).view, open],
    })
    const doormat = createPart(mat).view
    const view = new Container({
      children: [createPart(board).view, hole, doormat],
    })
    view.position.set(piece.x, piece.y)
    return {
      view,
      draw({ step }, alpha) {
        const time = step + alpha
        const grown = piece.turn * piece.turn
        hole.scale.set(1 + grown * 2.6)
        doormat.scale.set(1 + grown * 1.6)
        shine.tint = opalTint(time)
        shine.alpha = 0.4 + grown * 0.4 + 0.08 * Math.sin(time / 27)
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - 26,
          0.45 + piece.turn * 0.8,
          piece.steps,
          260,
        ),
      ],
    }
  },
})
