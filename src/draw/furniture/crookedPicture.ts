import { Container } from "pixi.js"
import { CROOKED, HOLE } from "@/src/sim/furniture/crookedPicture"
import { mix } from "../between"
import { line } from "../glass/brush"
import { shards } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { GILT, PLINTH } from "../secrets/paint"
import { opalLight, opalTint, secretLook } from "../secrets/opal"
import { createSpring } from "../spring"

const { width, height, foot } = CROOKED
const [W, H] = [width / 2, height / 2]

/** A quiet lake. The boat in it has seen the hole too, and rows away. */
const picture: Glass = [
  {
    points: box(-W, -H, width, height),
    colors: ["#c08a3c", "#d49c48", "#b07c34"],
    isSharp: true,
    light: 0.86,
    outer: 6,
    inner: 2.4,
    cut: (x, y) =>
      Math.abs(x) / W > Math.abs(y) / H
        ? 50 + Math.sign(x) * 9 + Math.floor((y + H) / 52)
        : 90 + Math.sign(y) * 9 + Math.floor((x + W) / 44),
    painted: GILT,
  },
  {
    points: box(-W + 20, -H + 20, width - 40, 74),
    colors: ["#e8b890", "#f0c8a0", "#dca488"],
    isSharp: true,
    light: 0.86,
    outer: 4,
    inner: 2,
    cut: (_, y) => Math.floor((y + H) / 25),
  },
  {
    points: box(-W + 20, -H + 94, width - 40, height - 114),
    colors: ["#4a88a4", "#5698b2", "#3e7896"],
    isSharp: true,
    light: 0.84,
    outer: 4,
    inner: 2,
    cut: (x, y) =>
      Math.floor((y + H) / 23) * 9 + Math.floor((x + W + y * 0.7) / 62),
    painted: { ...PLINTH, round: 4 },
  },
  {
    points: [-34, 24, -26, 40, 18, 40, 30, 22, 4, 28],
    colors: ["#8a4a5c"],
    light: 0.84,
    outer: 3.6,
    painted: { ...PLINTH, round: 4 },
  },
  {
    points: [-4, 24, -8, 6, 2, -2, 12, 6, 10, 26],
    colors: ["#efe0c0"],
    light: 0.95,
    outer: 3.2,
    painted: {
      ...PLINTH,
      round: 4,
      strokes: [line([-1, 7, -1, 9], 3), line([6, 7, 6, 9], 3)],
    },
  },
  {
    points: limb([10, 16, 38, 44], [2.6]),
    colors: ["#d8b070"],
    light: 0.9,
    outer: 2.6,
  },
]
const cord: Glass = [
  {
    points: limb([-W + 26, 0, 0, -46, W - 26, 0], [2.4]),
    colors: ["#c8a060"],
    light: 0.7,
    outer: 2.6,
  },
  {
    points: ellipse(0, -48, 8, 8, 12),
    colors: ["#ffd564"],
    light: 1,
    outer: 3,
    painted: GILT,
  },
]
const hole: Glass = [
  {
    points: [
      -HOLE.width / 2,
      -40,
      -44,
      -66,
      -14,
      -HOLE.height / 2,
      24,
      -68,
      52,
      -48,
      HOLE.width / 2,
      -4,
      50,
      44,
      30,
      70,
      -10,
      HOLE.height / 2,
      -40,
      62,
      -56,
      28,
    ],
    colors: ["#2a1c50", "#34245e", "#241846"],
    isSharp: true,
    light: 0.6,
    outer: 7,
    inner: 2.6,
    cut: shards(46, 5),
    painted: { ...PLINTH, round: 14 },
  },
]
const edge: Glass = [
  {
    points: box(-W - 7, -H - 7, width + 14, height + 14),
    colors: ["#ffffff"],
    isSharp: true,
    light: 1,
    outer: 0,
  },
]
/** How crooked it hangs, and how it hangs by one corner later. */
const CROOKED_BY = 0.075
const ASIDE_BY = 1.02

export const crookedPicture = secretLook({
  glasses: [picture, cord, hole],
  create(piece) {
    const gap = createPart(hole).view
    const shine = createHalo(edge, 30)
    shine.blendMode = "add"
    const inside = createHalo(hole, 26)
    inside.blendMode = "add"
    const pane = new Container({
      children: [createPart(cord).view, createPart(picture).view],
    })
    // It hangs from its upper left corner once that is all that holds it.
    const hung = new Container({ children: [pane] })
    pane.children[0].y = -H
    const view = new Container({ children: [shine, gap, inside, hung] })
    view.position.set(piece.x, piece.y - foot - H)
    const swing = createSpring(CROOKED_BY, { stiffness: 0.035, damping: 0.94 })
    let was = 0
    let open = 0
    return {
      view,
      step() {
        was = open
        const isAside = piece.state === "aside"
        open += (Number(isAside) - open) * 0.09
        swing.step(isAside ? ASIDE_BY : CROOKED_BY)
      },
      told: ({ what }) => void (what === "swings" && swing.kick(0.05)),
      draw({ step }, alpha) {
        const time = step + alpha
        const part = mix(was, open, alpha)
        const pivot = { x: -W * part, y: -H - 46 * (1 - part) }
        hung.position.set(pivot.x - 26 * part, pivot.y)
        pane.position.set(-pivot.x, -pivot.y)
        hung.rotation = swing.now() + Math.sin(time / 61) * 0.012
        const tint = opalTint(time)
        // The light behind it leaks out where it should touch the wall.
        shine.position.set(5 * (1 - part), 3)
        shine.rotation = -0.02
        shine.tint = tint
        shine.alpha = (0.55 + 0.14 * Math.sin(time / 37)) * (1 - part)
        gap.visible = part > 0.02
        inside.tint = tint
        inside.alpha = part * (0.5 + 0.1 * Math.sin(time / 29))
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - foot - H,
          0.24 + 0.4 * open,
          piece.steps,
          330,
        ),
      ],
    }
  },
})
