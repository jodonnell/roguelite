import { Container, Graphics } from "pixi.js"
import { highLoreOf } from "@/src/sim/secrets/high/lore"
import {
  DRIP_ASIDE,
  DRIP_EVERY,
  FULL_GROWN,
  GROWS_FOR,
  POT,
  SPOUT_HIGH,
} from "@/src/sim/furniture/thirstyPot"
import { clamp01, mix } from "../between"
import { line, ring, spot, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { overshoot } from "../pose"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { CHINA, GILT, MILK, TIMBER } from "../secrets/paint"
import { words } from "../words"

const T = POT.tall
const INK = "#2a1450"

/** Blue china, and it has not had a drop for years. */
const pot: Glass = [
  {
    points: [
      -22, 0, -34, -24, -33, -56, -24, -68, 24, -68, 33, -56, 34, -24, 22, 0,
    ],
    colors: ["#6a8ae0", "#7a9cf0", "#5c7ad0"],
    light: 1,
    outer: 5.5,
    inner: 2.4,
    cut: (x, y) => (x + y * 0.2 < -18 ? 0 : x + y * 0.2 < 12 ? 1 : 2),
    painted: { ...CHINA, deep: "#2c3490", high: "#e8f4ff", round: 18 },
  },
  {
    points: [-38, -64, -38, -80, 38, -80, 38, -64],
    colors: ["#ffd564", "#ffc23e"],
    light: 1,
    outer: 4.5,
    cut: (x) => (x < 4 ? 0 : 1),
    painted: GILT,
  },
]
const face = (strokes: NonNullable<Shape["painted"]>["strokes"]): Glass => [
  {
    points: ellipse(0, -36, 25, 20, 24),
    colors: ["#dfeaff"],
    light: 1.04,
    outer: 3,
    painted: { deep: "#7a8ad0", high: "#ffffff", round: 9, strokes },
  },
]
/** Its tongue hangs out. */
const parched = face([
  line([-16, -40, -10, -37, -5, -40], 3, { width: [2, 3.2, 2] }),
  line([5, -40, 10, -37, 16, -40], 3, { width: [2, 3.2, 2] }),
  line([-17, -47, -11, -49, -5, -45], 2.6),
  line([17, -47, 11, -49, 5, -45], 2.6),
  line([-8, -28, 0, -30, 8, -28], 3, { width: [2, 3, 2] }),
  spot([-1, -29, 7, -29, 7, -20, 3, -17, -1, -20], "#e89ac0"),
])
const content = face([
  line([-16, -39, -10, -44, -5, -39], 3.2, { width: [2, 3.4, 2] }),
  line([5, -39, 10, -44, 16, -39], 3.2, { width: [2, 3.4, 2] }),
  line([-9, -31, 0, -24, 9, -31], 3.4, { width: [2, 3.4, 2] }),
  wash([-18, -33, -15, -32], 6, 0.5, "#e07ab0"),
  wash([18, -33, 15, -32], 6, 0.5, "#e07ab0"),
])
const LEAF = { deep: "#14584c", high: "#eaffb0", round: 7 }
const GREENS = ["#6cc878", "#84d880", "#58b46c"]

const leaf = (x: number, y: number, long: number, turn: number): Shape => {
  const at = (far: number, aside: number) => [
    x + Math.cos(turn) * far - Math.sin(turn) * aside,
    y + Math.sin(turn) * far + Math.cos(turn) * aside,
  ]
  const w = long * 0.27
  return {
    points: [
      ...at(0, 0),
      ...at(long * 0.35, -w),
      ...at(long * 0.72, -w * 0.8),
      ...at(long, 0),
      ...at(long * 0.72, w * 0.8),
      ...at(long * 0.35, w),
    ],
    colors: [GREENS[Math.abs(Math.round(x + y + long)) % GREENS.length]],
    light: 1,
    outer: 3.4,
    painted: {
      ...LEAF,
      strokes: [line([...at(3, 0), ...at(long * 0.8, 0)], 2.2)],
    },
  }
}
const stem = (points: readonly number[], widths: readonly number[]): Shape => ({
  points: limb(points, widths),
  colors: ["#8a9a50"],
  light: 0.95,
  outer: 3.4,
  painted: { deep: "#3a3a5c", high: "#f0f0a0", round: 5 },
})
/** From the rim of the pot at 0, 0 upwards, for each time that it was watered. */
const wilted: Glass = [
  stem([0, 4, -2, -20, 8, -36, 24, -34, 30, -20], [3.4, 3, 2.6, 2.4, 2]),
  leaf(22, -34, 24, 1.3),
  leaf(4, -30, 20, 2.3),
]
const sprig: Glass = [
  stem([0, 4, -3, -30, 2, -62], [4, 3.6, 2.6]),
  leaf(-3, -24, 36, Math.PI + 0.35),
  leaf(-1, -32, 38, -0.4),
  leaf(1, -56, 34, Math.PI + 0.75),
  leaf(2, -60, 36, -0.95),
]
const flowerAt = (x: number, y: number): Shape[] => [
  {
    points: Array.from({ length: 10 }, (_, i) => {
      const far = i % 2 ? 15 : 8
      const turn = (i / 10) * Math.PI * 2
      return [x + Math.cos(turn) * far, y + Math.sin(turn) * far]
    }).flat(),
    colors: OPAL,
    light: 1.3,
    outer: 3.2,
    painted: MILK,
  },
  {
    points: ellipse(x, y, 5, 5, 12),
    colors: ["#ffd564"],
    light: 1.3,
    outer: 2.4,
    painted: GILT,
  },
]
const bush: Glass = [
  stem([0, 4, -4, -44, 2, -92], [5.5, 4.6, 3]),
  leaf(-3, -26, 46, Math.PI + 0.3),
  leaf(-2, -36, 48, -0.3),
  leaf(-2, -56, 46, Math.PI + 0.65),
  leaf(0, -64, 48, -0.7),
  leaf(1, -86, 38, Math.PI + 1.1),
  leaf(2, -88, 40, -1.15),
  ...flowerAt(-36, -52),
  ...flowerAt(34, -66),
  ...flowerAt(0, -106),
]
const crown = (x: number, y: number, a: number, b: number): Shape => ({
  points: ellipse(x, y, a, b, 20),
  colors: GREENS,
  light: 0.98,
  outer: 4.4,
  inner: 2.4,
  cut: (px, py) => Math.floor((px * 0.7 + py + 400) / 24),
  painted: { ...LEAF, round: 18, hatch: 0.1 },
})
const tree: Glass = [
  stem([0, 6, -5, -40, 3, -78], [8, 6.5, 5.5]),
  stem([-1, -46, 22, -66], [4, 3]),
  crown(-34, -92, 34, 28),
  crown(36, -88, 34, 28),
  crown(0, -122, 42, 34),
]
const plants = [wilted, sprig, bush, tree]
const pear: Glass = [
  {
    points: [
      0, -4, 6, 2, 8, 12, 14, 24, 9, 35, 0, 38, -9, 35, -14, 24, -8, 12, -6, 2,
    ],
    colors: ["#ffe07a", "#ffd050"],
    light: 1.2,
    outer: 4,
    cut: (x) => (x < 2 ? 0 : 1),
    painted: { deep: "#c07848", high: "#fffce0", round: 9 },
  },
  {
    points: limb([0, -2, 3, -12], [2.4, 2]),
    colors: ["#a8644e"],
    light: 0.9,
    outer: 2.4,
  },
]
/** A gutter that ends as a fish, on the wall. */
const spout: Glass = [
  {
    points: [
      -54, -30, -34, -20, -14, -24, 8, -16, 17, -2, 8, 12, -14, 16, -34, 8, -54,
      18, -46, -6,
    ],
    colors: ["#5aa8a8", "#6abcb4", "#4a9498"],
    light: 0.95,
    outer: 5,
    inner: 2.4,
    cut: (x) => (x < -34 ? 0 : x < -8 ? 1 : 2),
    painted: {
      deep: "#1c3c78",
      high: "#d4fff0",
      round: 11,
      strokes: [
        spot(ring(0, -8, 4.4), "#fff6d8"),
        spot(ring(1, -7, 2.2), INK),
        line([-24, -14, -18, -4, -24, 6], 2.4),
        line([-34, -14, -28, -4, -34, 4], 2.4),
        line([6, 8, 10, 3, 16, 1], 3),
      ],
    },
  },
]
const drop: Glass = [
  {
    points: [0, -13, 6, 0, 6, 6, 0, 11, -6, 6, -6, 0],
    colors: [OPAL[4]],
    light: 1.5,
    outer: 3,
    painted: MILK,
  },
]
const tag: Glass = [
  {
    points: [-46, -13, 46, -13, 46, 13, -46, 13],
    colors: ["#e8c890"],
    isSharp: true,
    light: 1,
    outer: 3.6,
    painted: { ...TIMBER, deep: "#8a5a68", high: "#fff4d0" },
  },
]
const FALLS = 34
/** Where the pears hang, and the last of them is the new one. */
const PEARS = [
  { x: -36, y: -84 },
  { x: 38, y: -80 },
  { x: 2, y: -108 },
]

export const thirstyPot = secretLook({
  glasses: [pot, parched, content, ...plants, pear, spout, drop, tag],
  create(piece, run) {
    const dry = createPart(parched).view
    const glad = createPart(content).view
    const stages = plants.map((glass) => createPart(glass).view)
    const pears = PEARS.map(({ x, y }) => {
      const one = createPart(pear).view
      one.position.set(x, y)
      return one
    })
    const plant = new Container({ children: [...stages, ...pears] })
    plant.y = -T + 6
    const [name] = highLoreOf(run).waterers.slice(-1)
    const label = new Container({ visible: !!name })
    label.addChild(createPart(tag).view)
    label.addChild(words(name?.split(" ")[0] ?? "", 0, 0, { size: 20 }))
    label.position.set(0, -6)
    const halo = createHalo(pot, 30)
    halo.blendMode = "add"
    const pottery = new Container({
      children: [halo, plant, createPart(pot).view, dry, glad, label],
    })
    const dripX = piece.homeX + piece.vx * DRIP_ASIDE
    const gutter = createPart(spout).view
    gutter.scale.x = piece.vx
    gutter.position.set(dripX - piece.vx * 12, piece.y - SPOUT_HIGH)
    const falling = createPart(drop).view
    const pool = new Graphics()
    const view = new Container({ children: [pool, gutter, pottery, falling] })
    view.position.set(0, 0)
    let time = 0
    return {
      view,
      trembling: [pottery],
      step: () => (time += 1),
      draw(_, alpha) {
        const now = time + alpha
        const { state, steps, length } = piece
        const x = mix(piece.wasX, piece.x, alpha)
        const isGlad = state === "drinks" || state === "grown"
        const grows = state === "drinks" ? steps / GROWS_FOR : 0
        pottery.position.set(x, piece.y)
        const lean = state === "slides" ? (piece.spin - x) * 0.0032 : 0
        pottery.rotation = lean + Math.sin(now / 31) * (isGlad ? 0.012 : 0)
        dry.visible = !isGlad
        glad.visible = isGlad
        // The new one comes up as the old one sinks into the pot.
        const next = Math.min(FULL_GROWN, length + 1)
        const isNew = grows > 0.45 && next !== length
        stages.forEach((one, i) => {
          one.visible = i === (isNew ? next : length)
        })
        const shown = stages[isNew ? next : length]
        const size =
          next === length || grows === 0
            ? 1
            : isNew
              ? overshoot(clamp01((grows - 0.45) / 0.5))
              : 1 - grows * 0.5
        shown.scale.set(size)
        plant.rotation =
          Math.sin(now / 43) * 0.03 -
          lean * 3 +
          (length === FULL_GROWN && !isGlad ? 0.05 : 0)
        pears.forEach((one, i) => {
          const isRipe = state === "grown" && steps > 0
          one.visible = length === FULL_GROWN && (i < 2 ? isGlad : isRipe)
          const ripens = i < 2 ? clamp01(grows * 2 - i * 0.5) : 1
          one.scale.set((state === "grown" ? 1 : overshoot(ripens)) * 0.95)
          one.rotation = Math.sin(now / 27 + i) * 0.08
        })
        halo.tint = opalTint(now)
        halo.alpha = isGlad ? 0.42 : 0.16

        const beat = now % DRIP_EVERY
        const hangs = beat / (DRIP_EVERY - FALLS)
        const falls = (beat - (DRIP_EVERY - FALLS)) / FALLS
        const top = piece.y - SPOUT_HIGH + 16
        const isUnder = Math.abs(x - dripX) < 40
        const floor = piece.y - (isUnder ? T : 4)
        falling.scale.set(falls > 0 ? 1 : 0.3 + hangs * 0.7)
        falling.position.set(
          dripX,
          falls > 0 ? mix(top, floor, falls ** 2) : top,
        )
        pool.clear()
        const wide = isUnder ? 20 : 48
        if (!isUnder) {
          pool
            .ellipse(dripX, piece.y - 2, wide, 6)
            .fill({ color: "#1c3c78", alpha: 0.85 })
            .ellipse(dripX, piece.y - 3, wide - 6, 4)
            .fill({ color: "#8ae0ec", alpha: 0.6 })
        }
        const rings = beat / 30
        if (rings < 1) {
          pool
            .ellipse(
              dripX,
              floor,
              wide * (0.3 + rings * 0.9),
              7 * (0.3 + rings),
            )
            .stroke({ color: "#e8fff8", width: 3, alpha: 1 - rings })
        }
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - 120,
          piece.state === "grown" ? 0.62 : 0.26,
          piece.steps,
          330,
        ),
        opalLight(dripX, piece.y - 30, 0.2, piece.steps, 180),
      ],
    }
  },
})
