import { Container, Graphics } from "pixi.js"
import { KNITTED, ROWS, THREAD_END } from "@/src/sim/furniture/looseThread"
import { clamp01, mix } from "../between"
import { line, spot } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"

const W = KNITTED.wide
const H = KNITTED.tall
const ROW = (2 * H) / ROWS
/** Stitches, as they are knitted: each is a small V. */
const stitches = (
  rows: readonly number[],
  color: `#${string}`,
  aside = W - 8,
) =>
  rows.flatMap((row) => {
    const y = -H + (row + 0.5) * ROW
    return Array.from({ length: Math.floor((2 * aside) / 16) }, (_, i) => {
      const x = -aside + 8 + i * 16
      return line([x - 6, y - 4, x, y + 4, x + 6, y - 4], 2.6, {
        paint: color,
        width: [2, 2.8, 2],
        strength: 0.55,
      })
    })
  })
const band = (row: number, rows: number, color: string): Glass[0] => ({
  points: box(-W, -H + row * ROW, 2 * W, rows * ROW),
  colors: [color],
  isSharp: true,
  light: 0.96,
  outer: 2.4,
  painted: { deep: "#28206a", high: "#fff2d0", round: 5 },
})
/** Steps of whole stitches: that is how a moon looks when it is knitted. */
const MOON = [
  -12, -48, 24, -48, 24, -36, 36, -36, 36, -24, 12, -24, 12, 24, 36, 24, 36, 36,
  24, 36, 24, 48, -12, 48, -12, 36, -24, 36, -24, 24, -36, 24, -36, -24, -24,
  -24, -24, -36, -12, -36,
]

const knitting: Glass = [
  {
    points: box(-W, -H, 2 * W, 2 * H),
    colors: ["#2f7f8c", "#37909a", "#2a7484"],
    isSharp: true,
    light: 0.86,
    outer: 5,
    inner: 1.6,
    cut: (_, y) => Math.floor((y + H) / ROW),
    painted: {
      deep: "#143468",
      high: "#a4f0dc",
      round: 10,
      strokes: stitches([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "#8adcd0"),
    },
  },
  band(0, 1, "#e8b85c"),
  band(ROWS - 2, 1, "#c79ae8"),
  band(ROWS - 1, 1, "#e8b85c"),
  {
    points: MOON,
    colors: ["#fff0c4", "#ffe4a0", "#fff6dc"],
    isSharp: true,
    light: 1.12,
    outer: 3.6,
    inner: 1.4,
    cut: (_, y) => Math.floor((y + H) / ROW),
    painted: { deep: "#b88a70", high: "#ffffff", round: 8 },
  },
]
const rod: Glass = [
  {
    points: limb([-W - 20, 0, W + 20, 0], [5.5, 5.5]),
    colors: ["#b8785a", "#a8644e"],
    isSharp: true,
    light: 0.95,
    outer: 4,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: TIMBER,
  },
  ...[-1, 1].map((side) => ({
    points: ellipse(side * (W + 22), 0, 10, 10, 16),
    colors: ["#ffd564"],
    light: 1,
    outer: 4,
    painted: GILT,
  })),
]
/** What the wall has been wearing it for. */
const attic: Glass = [
  {
    points: arch(0, H - 2, 130, 2 * H - 6),
    colors: ["#c08a5c", "#b07a50"],
    isSharp: true,
    light: 0.9,
    outer: 5,
    painted: { ...TIMBER, round: 9 },
  },
  {
    points: arch(0, H - 14, 104, 2 * H - 32),
    colors: ["#3a56b0", "#4a6ac8", "#304a9c", "#5a7ad8"],
    isSharp: true,
    light: 1.02,
    outer: 4,
    inner: 3,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < 4 ? 0 : 2),
    painted: {
      deep: "#182064",
      high: "#c0dcff",
      round: 16,
      strokes: [
        spot([-26, -20, -23, -27, -20, -20, -23, -13], "light"),
        spot([22, -34, 25, -41, 28, -34, 25, -27], "light"),
        spot([30, 24, 32, 19, 34, 24, 32, 29], "light"),
      ],
    },
  },
]
/** One half of a moth, from its middle to the right. */
const wing: Glass = [
  {
    points: [0, -4, 9, -18, 24, -20, 27, -9, 17, 0, 21, 9, 12, 14, 0, 5],
    colors: OPAL,
    light: 1.3,
    outer: 3.2,
    inner: 1.8,
    cut: (x, y) => (y < 0 ? 0 : 1) + (x > 15 ? 2 : 0),
    painted: { ...MILK, strokes: [spot(ellipse(17, -11, 3), "#5a3a8c")] },
  },
]
const body: Glass = [
  {
    points: limb([0, -9, 0, 10], [4.5, 3]),
    colors: ["#fff0d0"],
    light: 1.1,
    outer: 3,
    painted: { deep: "#8a6a9a", high: "#ffffff" },
  },
]

const createMoth = () => {
  const wings = [1, -1].map((side) => {
    const one = createPart(wing).view
    one.scale.x = side
    return one
  })
  const view = new Container({ children: [...wings, createPart(body).view] })
  return {
    view,
    flap(open: number) {
      wings.forEach((one, i) => (one.scale.x = (i ? -1 : 1) * open))
    },
  }
}
const SITS = [
  { x: -22, y: 14, turn: -0.3 },
  { x: 24, y: 30, turn: 0.35 },
]
const FLIES = 80
const DARK = "#1c1238"

export const looseThread = secretLook({
  glasses: [knitting, rod, attic, wing, body],
  create(piece) {
    const mask = new Graphics()
    const cloth = createPart(knitting).view
    cloth.mask = mask
    const window = createPart(attic).view
    const moths = SITS.map(() => createMoth())
    const bar = createPart(rod).view
    bar.y = -H - 4
    const halo = createHalo(rod, 26)
    halo.blendMode = "add"
    halo.y = bar.y
    const frame = new Container({
      children: [
        window,
        ...moths.map(({ view }) => view),
        mask,
        cloth,
        halo,
        bar,
      ],
    })
    frame.position.set(piece.x, piece.y - KNITTED.high)
    const thread = new Graphics()
    const view = new Container({ children: [frame, thread] })
    let isFree = piece.state === "undone" ? FLIES : 0

    /** Dark, and then the wool on it, as everything here has its lead. */
    const lay = (points: readonly number[], color: number) => {
      for (const [width, paint, alpha] of [
        [9, DARK, 0.9],
        [4.6, color, 1],
      ] as const) {
        thread.moveTo(points[0], points[1])
        for (let i = 2; i < points.length; i += 4) {
          thread.quadraticCurveTo(
            points[i],
            points[i + 1],
            points[i + 2],
            points[i + 3],
          )
        }
        thread.stroke({
          width,
          color: paint,
          alpha,
          cap: "round",
          join: "round",
        })
      }
    }

    return {
      view,
      trembling: [frame],
      step() {
        if (piece.state === "undone") isFree = Math.min(FLIES, isFree + 1)
      },
      draw({ hero, step }, alpha) {
        const time = step + alpha
        const { state, vx: side } = piece
        const left = 1 - (state === "undone" ? 1 : piece.turn)
        // It goes to and fro as each row comes undone.
        const row = left * ROWS
        const whole = Math.floor(row)
        const part = row - whole
        const isBack = whole % 2 === 0
        mask.clear()
        if (whole > 0) mask.rect(-W - 6, -H - 6, 2 * W + 12, whole * ROW + 6)
        const wide = part * 2 * W
        if (part > 0)
          mask.rect(isBack ? -W : W - wide, -H + whole * ROW, wide, ROW)
        mask.fill("#ffffff")
        cloth.visible = left > 0
        halo.tint = opalTint(time)
        halo.alpha = 0.16

        thread.clear()
        if (state !== "undone") {
          const from =
            left >= 1
              ? { x: piece.x + side * W, y: piece.y - KNITTED.high + H }
              : {
                  x: piece.x + (isBack ? -W + wide : W - wide),
                  y: piece.y - KNITTED.high - H + (whole + 1) * ROW,
                }
          const color = opalTint(time)
          if (state === "held") {
            const x = mix(hero.wasX, hero.x, alpha) - hero.facing * 10
            const y = mix(hero.wasY, hero.y, alpha) - 12
            const sag = Math.max(20, 90 - Math.abs(x - from.x) * 0.1)
            const low = Math.max(from.y, y) + sag * 0.4
            lay(
              [
                from.x,
                from.y,
                (from.x + x) / 2,
                Math.min(low, piece.y - 6),
                x,
                y,
              ],
              color,
            )
            thread.circle(x, y, 6).fill(color)
          } else {
            const end = piece.x + side * THREAD_END
            const loose = state === "snapped" ? 0.6 : 1
            // Its tip lifts now and then, as if somebody had pulled at it.
            const beckons = Math.max(0, Math.sin(time / 34)) ** 8 * 16
            const floor = piece.y - 5
            lay(
              [
                from.x,
                from.y,
                from.x + side * 4,
                floor - 40,
                mix(from.x, end, 0.35 * loose),
                floor,
                mix(from.x, end, 0.62 * loose),
                floor + 6,
                mix(from.x, end, 0.7 * loose),
                floor - 12,
                mix(from.x, end, 0.8 * loose),
                floor - 26,
                mix(from.x, end, 0.78 * loose),
                floor - 4,
                mix(from.x, end, 0.95 * loose),
                floor + 4,
                mix(from.x, end, loose),
                floor - 8 - beckons,
              ],
              color,
            )
          }
        }
        moths.forEach((moth, i) => {
          const { x, y, turn } = SITS[i]
          const goes = clamp01((isFree - i * 14) / (FLIES - 14))
          const toX = mix(hero.wasX, hero.x, alpha) - piece.x
          const toY = mix(hero.wasY, hero.y, alpha) - 110 - frame.y
          const arc = Math.sin(goes * Math.PI)
          moth.view.position.set(
            mix(x, toX, goes) + Math.sin(goes * 9 + i * 2) * 34 * arc,
            mix(y, toY, goes) - arc * 70,
          )
          moth.view.rotation = turn * (1 - goes)
          moth.view.visible = goes < 1
          moth.flap(
            goes > 0
              ? 0.55 + 0.45 * Math.sin(time * 0.9)
              : 0.9 + 0.1 * Math.sin(time / 26 + i),
          )
        })
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - KNITTED.high,
          piece.state === "undone" ? 0.6 : 0.24 + piece.turn * 0.3,
          piece.steps,
          340,
        ),
      ],
    }
  },
})
