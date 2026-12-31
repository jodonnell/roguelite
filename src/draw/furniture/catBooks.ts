import { Container } from "pixi.js"
import {
  isSorted,
  SHELF,
  slotBefore,
  SPINE,
  STRETCHES,
} from "@/src/sim/furniture/catBooks"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { clamp01, mix, smooth } from "../between"
import { line, type Stroke } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { createHalo } from "../glass/halo"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, limb, soften } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, TIMBER } from "../secrets/paint"

const COUNT = 4
const TALL = SHELF.top - SHELF.foot - 6
const FUR = { deep: "#a84a38", high: "#fff0a8", round: 14 } as const

/*
 * The cat, as it lies across all four. 0 is the middle of the row, and the top of the
 * shelf. It was painted there by somebody who had a cat on the desk, and gave in.
 */
const trunk = soften([
  -74, -14, -72, -52, -44, -84, 2, -94, 46, -84, 76, -56, 84, -26, 72, -13, 0,
  -10,
])
const tail = limb(
  [66, -22, 92, -20, 106, -40, 100, -66, 86, -78, 92, -94],
  [12, 12, 11, 10, 8, 5],
)
const head = soften([
  -110, -40, -108, -64, -106, -88, -94, -74, -72, -74, -58, -88, -54, -62, -52,
  -40, -64, -22, -82, -17, -100, -23,
])
const stripes: readonly Stroke[] = [
  [-34, -83, -26, -62, -30, -46],
  [-8, -91, 0, -66, -5, -46],
  [18, -90, 26, -66, 20, -46],
  [44, -83, 50, -62, 42, -44],
].map((points) =>
  line(points, 7, { paint: "#b8563a", strength: 0.75, soft: 1.2 }),
)
const face: readonly Stroke[] = [
  line([-104, -51, -97, -47, -90, -51], 3, { width: [1.6, 3, 1.6] }),
  line([-74, -51, -67, -47, -60, -51], 3, { width: [1.6, 3, 1.6] }),
  line([-88, -37, -82, -33, -76, -37], 2.6, { width: [1.4, 2.6, 1.4] }),
  line([-86, -72, -85, -62], 3.4, { paint: "#b8563a" }),
  line([-78, -72, -78, -62], 3.4, { paint: "#b8563a" }),
]
/** What of an outline is between two uprights. */
const between = (points: readonly number[], left: number, right: number) => {
  const cut = (from: readonly number[], at: number, way: 1 | -1) => {
    const kept: number[] = []
    const count = from.length / 2
    for (let i = 0; i < count; i += 1) {
      const next = ((i + 1) % count) * 2
      const [x, y] = [from[i * 2], from[i * 2 + 1]]
      const [toX, toY] = [from[next], from[next + 1]]
      const isIn = (x - at) * way >= 0
      if (isIn) kept.push(x, y)
      if (isIn === (toX - at) * way >= 0) continue
      const part = (at - x) / (toX - x)
      kept.push(at, y + (toY - y) * part)
    }
    return kept
  }
  return cut(cut(points, left, 1), right, -1)
}

const COVERS = [
  ["#4a5cb8", "#5a6cc8"],
  ["#2e7c7c", "#3a8c88"],
  ["#7a4aa8", "#8a5ab8"],
  ["#3c6ca8", "#4a7cb8"],
] as const
/** Around the middle of its foot, with its part of the cat. */
const paintBooks = (hasCat: boolean): readonly Glass[] =>
  COVERS.map((colors, i) => {
    const middle = (i - (COUNT - 1) / 2) * SPINE
    const half = SPINE / 2 - 2
    // They aren't of one height, or it would be a wall.
    const top = -TALL + [6, 0, 12, 3][i]
    const moved = (points: readonly number[]) =>
      points.map((value, at) => (at % 2 ? value : value - middle))
    const part = (
      points: readonly number[],
      strokes: readonly Stroke[],
    ): Shape[] => {
      const here = moved(between(points, middle - half + 1, middle + half - 1))
      if (here.length < 6) return []
      return [
        {
          points: here,
          colors: ["#ffc050"],
          isSharp: true,
          light: 1.2,
          outer: 3,
          painted: {
            ...FUR,
            strokes: strokes.map((stroke) => ({
              ...stroke,
              points: moved(stroke.points),
            })),
          },
        },
      ]
    }
    return [
      {
        points: box(-half, top, half * 2, -top),
        colors,
        isSharp: true,
        light: 0.92,
        outer: 4.6,
        inner: 2,
        cut: (_, y) => (y > -8 || y < top + 24 ? 1 : 0),
        painted: { deep: "#140c4c", high: "#b8d0ff", round: 12 },
      },
      {
        points: box(-half + 2, top + 12, half * 2 - 4, 7),
        colors: ["#ffd564"],
        isSharp: true,
        light: 1,
        outer: 2.8,
        painted: GILT,
      },
      ...(hasCat
        ? [...part(tail, []), ...part(trunk, stripes), ...part(head, face)]
        : []),
    ]
  })
const books = paintBooks(true)
/** It took itself along when it went. */
const bare = paintBooks(false)
const shelf: Glass = [
  {
    points: box(-SPINE * 2 - 18, -SHELF.foot, SPINE * 4 + 36, 13),
    colors: ["#c48664", "#b8785a", "#a86a50"],
    isSharp: true,
    light: 1,
    outer: 4.8,
    inner: 2,
    cut: (x) => Math.floor((x + 200) / 58),
    painted: TIMBER,
  },
  ...[-1, 1].flatMap((way): Glass => [
    {
      points: box(
        way * (SPINE * 2 - 8) - 9,
        -SHELF.foot + 12,
        18,
        SHELF.foot - 12,
      ),
      colors: ["#a86a50"],
      isSharp: true,
      light: 0.92,
      outer: 4.4,
      painted: TIMBER,
    },
    {
      points: [
        way * (SPINE * 2 + 3),
        -SHELF.foot,
        way * (SPINE * 2 + 16),
        -SHELF.foot,
        way * (SPINE * 2 + 13),
        -SHELF.foot - 46,
        way * (SPINE * 2 + 4),
        -SHELF.foot - 62,
      ],
      colors: ["#b8785a"],
      light: 0.98,
      outer: 4.2,
      painted: TIMBER,
    },
  ]),
]
const furry = (
  points: readonly number[],
  strokes: readonly Stroke[],
  hasCuts = false,
): Shape => ({
  points,
  colors: ["#ffc050", "#ffb040"],
  light: 1.28,
  outer: 4.6,
  inner: 2,
  // Across, as its stripes go. No lead crosses its face.
  cut: hasCuts ? (x, y) => Math.floor((x - y * 0.12 + 200) / 52) : () => 0,
  painted: { ...FUR, strokes },
})
/** The same cat, once it is a cat. */
const awake: Glass = [
  furry(trunk, stripes, true),
  furry(head, face.slice(2)),
  ...[-97, -67].flatMap((x, i) =>
    lampEye(
      {
        x,
        y: -50,
        size: 7.5,
        color: OPAL[0],
        high: "#f4fff0",
        inward: i === 0 ? 1 : -1,
      },
      "sly",
    ),
  ),
]
const curls: Glass = [
  furry(
    limb(
      [0, 0, 26, 2, 40, -18, 34, -44, 20, -56, 26, -72],
      [12, 12, 11, 10, 8, 5],
    ),
    [],
  ),
]

const slotAt = (slot: number) => (slot - (COUNT - 1) / 2) * SPINE

export const catBooks = secretLook({
  glasses: [shelf, ...books, ...bare, awake, curls],
  create(piece) {
    const row = books.map((glass, book) => {
      const painted = createPart(glass).view
      const blank = createPart(bare[book]).view
      const view = new Container({ children: [blank, painted] })
      const x = slotAt(piece.met.indexOf(book))
      view.position.set(x, -SHELF.foot)
      return { view, painted, x, wasX: x, from: x, hop: 0, lean: 0 }
    })
    const end = createPart(curls).view
    end.position.set(66, -22)
    const cat = new Container({ children: [end, createPart(awake).view] })
    const halo = createHalo(awake, 44)
    halo.blendMode = "add"
    const whole = new Container({ children: [halo, cat], y: -SHELF.foot })
    const view = new Container({
      children: [createPart(shelf).view, ...row.map((one) => one.view), whole],
    })
    view.position.set(piece.x, piece.y)
    return {
      view,
      trembling: [],
      step(run) {
        const { hero } = run
        const isNear =
          isPeaceful(run) &&
          !isSorted(piece) &&
          Math.abs(hero.x - piece.x) < SPINE * 3.4 &&
          Math.abs(hero.y - piece.y) < 100
        const meant = isNear ? piece.met[slotBefore(piece, run)] : -1
        row.forEach((one, book) => {
          one.wasX = one.x
          const goal = slotAt(piece.met.indexOf(book))
          if (Math.abs(goal - one.from) > 1) {
            // The one that is struck goes over the heads of the others.
            one.hop = Math.abs(goal - one.from) > SPINE * 1.5 ? 1 : 0
            const isStruck = piece.met.at(hero.facing > 0 ? -1 : 0) === book
            if (isStruck) one.hop = 1
            one.from = goal
          }
          one.x += (goal - one.x) * 0.16
          one.hop *= 0.9
          one.lean += (Number(book === meant) - one.lean) * 0.2
        })
      },
      draw({ step }, alpha) {
        const time = step + alpha
        row.forEach((one) => {
          one.view.x = mix(one.wasX, one.x, alpha)
          one.view.y =
            -SHELF.foot - Math.sin(one.hop * Math.PI) * 46 - one.lean * 11
          one.view.rotation =
            one.lean * Math.sin(time / 8) * 0.025 + one.hop * 0.12
        })
        const isAwake = piece.state === "wakes"
        const isStill = !isAwake && piece.state !== "gone"
        for (const { painted } of row) painted.visible = isStill
        const steps = piece.steps + alpha
        whole.visible = isAwake
        if (!isAwake) return
        // It opens its eyes, makes itself long, and is somewhere else.
        const arches = Math.sin(clamp01((steps - 24) / 38) * Math.PI)
        const leaps = clamp01((steps - 66) / (STRETCHES - 66))
        cat.alpha = clamp01(steps / 10) * (1 - clamp01((leaps - 0.7) / 0.3))
        cat.scale.set(1 + arches * 0.1, 1 + arches * 0.22)
        cat.position.set(
          -leaps * 220,
          -Math.sin(leaps * Math.PI) * 60 + leaps * 30,
        )
        cat.rotation = leaps > 0 ? (leaps - 0.4) * -0.3 : 0
        end.rotation = Math.sin(time / 6) * 0.16
        halo.tint = opalTint(time)
        halo.alpha = 0.6 * cat.alpha * smooth(steps / 20) * (1 - leaps)
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - 110,
          piece.state === "wakes" ? 0.9 : 0.42,
          piece.steps,
          360,
        ),
      ],
    }
  },
})
