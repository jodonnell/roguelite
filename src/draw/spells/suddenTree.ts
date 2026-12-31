import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import {
  BURNING_STEPS,
  FADING_STEPS,
  GROWING_STEPS,
  LASTS,
} from "@/src/sim/spells/suddenTree"
import { smooth } from "../between"
import { between, line, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { INK } from "../look"
import { glowing, popIn, type SpellLook } from "./look"

const LEAVES = ["#5fc46a", "#8fe07a", "#3fae78"] as const
const BLOSSOM = ["#fff2ff", "#f4c8ff"] as const
const BARK = { deep: "#3a1c60", high: "#f0b890", round: 14, hatch: 0.18 }
const FLAME = ["#fff3cf", "#ffd76a", "#ffb347"]

/** One cell of the trunk's height, and it is as long as it has to be. */
const PIECE = CELL
const trunkPiece = (seed: number): Glass => {
  const bend = seed % 2 ? 3 : -3
  return [
    {
      points: limb(
        [0, 4, bend, -PIECE / 2, 0, -PIECE - 4],
        [21 - seed * 0.2, 19, 20],
      ),
      colors: ["#9a6a88", "#b07c90"],
      light: 1.05,
      outer: 4.5,
      cut: (x) => (x < bend ? 0 : 1),
      painted: {
        ...BARK,
        strokes: [
          ...between(
            [-13, 0, -11 + bend, -30, -13, -60],
            [13, 0, 12 + bend, -30, 12, -60],
            4,
            (points) => line(points, 2.4, { strength: 0.6 }),
          ),
          line([-9, -22 - seed * 6, 0, -28 - seed * 6, 9, -21 - seed * 6], 3),
        ],
      },
    },
  ]
}
const trunk = [trunkPiece(0), trunkPiece(1), trunkPiece(2)]

/** What it stands on: roots that have come up through the floor. */
const roots: Glass = [
  {
    points: [
      -58, 2, -36, -12, -22, -34, 22, -34, 34, -14, 60, 2, 26, -3, 8, 3, -14,
      -3, -32, 3,
    ],
    colors: ["#9a6a88", "#b07c90"],
    light: 1.05,
    outer: 4.5,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: {
      ...BARK,
      strokes: [
        line([-13, -30, -18, -14, -38, -4], 3),
        line([12, -30, 16, -14, 38, -4], 3),
      ],
    },
  },
]

const leafAt = (x: number, y: number, way: number, size: number): number[] =>
  [0, 0, 11, -8, 27, -5, 34, 0, 26, 7, 10, 8].map((_, i, all) => {
    const [px, py] = i % 2 ? [all[i - 1], all[i]] : [all[i], all[i + 1]]
    return i % 2
      ? y + (Math.sin(way) * px + Math.cos(way) * py) * size
      : x + (Math.cos(way) * px - Math.sin(way) * py) * size
  })

/** A bunch of leaves, round and ragged at its edge, with its middle here. */
const bunch = (x: number, y: number, size: number, i: number): Shape => ({
  points: Array.from({ length: 18 }, (_, at) => {
    const turn = (at / 18) * Math.PI * 2 + i
    const far = size * (at % 2 ? 0.82 : 1.06)
    return [x + Math.cos(turn) * far, y + Math.sin(turn) * far * 0.84]
  }).flat(),
  colors: [LEAVES[i % 3], LEAVES[(i + 1) % 3]],
  light: 1.15,
  outer: 4,
  inner: 2.4,
  cut: (px, py) => (px - x + (py - y) * 0.5 < size * 0.1 ? 0 : 1),
  painted: {
    deep: "#1a5c5c",
    high: "#f4ffb0",
    round: size * 0.55,
    hatch: 0.1,
    strokes: [
      wash([x - size * 0.6, y + size * 0.4, x + size * 0.5, y + size * 0.5], 8),
      ...[0.4, 2.3, 4.4].map((turn) =>
        line(
          [0.2, 0.7].flatMap((far) => [
            x + Math.cos(turn) * size * far,
            y + Math.sin(turn) * size * far * 0.9,
          ]),
          2.6,
          { strength: 0.5 },
        ),
      ),
    ],
  },
})

/** A flower with five petals. */
const flower = (x: number, y: number, size: number, i: number): Shape => ({
  points: Array.from({ length: 20 }, (_, at) => {
    const turn = (at / 20) * Math.PI * 2 + i
    const far = size * (0.75 + 0.3 * Math.cos(turn * 5))
    return [x + Math.cos(turn) * far, y + Math.sin(turn) * far]
  }).flat(),
  colors: [BLOSSOM[i % 2]],
  light: 1.45,
  outer: 3,
  painted: {
    deep: "#c070d0",
    high: "#ffffff",
    round: size * 0.4,
    strokes: [spot(leafAt(x - 3, y, 0, size * 0.017), "#ffcf5a")],
  },
})

/** A branch as long as this many cells. It goes to the right from 0, its top at 0. */
const branchOf = (cells: number): Glass => {
  const long = cells * CELL
  return [
    bunch(long - 32, 29, 30, 1),
    bunch(long - 80, 34, 36, 0),
    ...(cells > 2 ? [bunch(long - 128, 32, 28, 2)] : []),
    {
      points: [
        -4,
        1,
        long * 0.5,
        0,
        long - 6,
        1,
        long,
        6,
        long * 0.8,
        15,
        long * 0.4,
        22,
        -4,
        32,
      ],
      colors: ["#b07c90", "#9a6a88"],
      light: 1.1,
      outer: 4.5,
      cut: (x) => Math.floor(x / 74) & 1,
      painted: {
        ...BARK,
        round: 8,
        strokes: [
          // What one can drop through has a slim edge of ice.
          line([0, 2, long * 0.5, 1.5, long - 4, 3], 4.5, {
            paint: "#d8f6ff",
            width: [4.5],
            strength: 1,
          }),
          line([6, 18, long * 0.4, 12, long * 0.8, 9], 2.6),
        ],
      },
    },
    flower(long - 24, 24, 11, 0),
    flower(long - 92, 33, 12, 1),
  ]
}
const branches = [2, 3, 4].map((cells) => ({ cells, glass: branchOf(cells) }))

/** Its crown, where no branch is. The middle of its foot is at 0, 0. */
const crown: Glass = [
  bunch(-62, -26, 40, 0),
  bunch(64, -28, 41, 1),
  bunch(-32, -72, 42, 2),
  bunch(36, -76, 40, 0),
  bunch(0, -34, 48, 1),
  flower(-52, -44, 12, 0),
  flower(22, -62, 13, 1),
  flower(56, -20, 11, 2),
  flower(-12, -88, 11, 3),
]

/** A sapling that has far too much to do. */
const emblem: Glass = [
  {
    points: limb([0, 40, 3, 16, -1, -6], [9, 6, 5]),
    colors: ["#b07c90"],
    light: 1.1,
    outer: 4,
    painted: { ...BARK, round: 6, strokes: [line([-1, 34, 2, 12], 2.4)] },
  },
  {
    points: limb([1, 20, 20, 12, 34, 13], [5, 4, 3]),
    colors: ["#b07c90"],
    light: 1.1,
    outer: 4,
    painted: { ...BARK, round: 5 },
  },
  bunch(-20, -14, 19, 0),
  bunch(20, -16, 20, 1),
  bunch(0, -26, 21, 2),
  bunch(33, 8, 11, 0),
  flower(-14, -20, 7, 0),
  flower(16, -8, 7, 1),
]

/** Flames that lick up along something, from left to right. */
const drawFlames = (
  pen: Graphics,
  { from, to, y, high }: Record<"from" | "to" | "y" | "high", number>,
  time: number,
  strength: number,
) => {
  const count = Math.max(2, Math.round((to - from) / 26))
  for (let i = 0; i < count; i += 1) {
    const x = from + ((i + 0.5) / count) * (to - from)
    const up = high * strength * (0.65 + 0.35 * Math.sin(time * 0.35 + i * 2.1))
    const lean = Math.sin(time * 0.22 + i) * 7
    for (const [size, color] of [
      [1, FLAME[2]],
      [0.62, FLAME[1]],
      [0.32, FLAME[0]],
    ] as const) {
      pen
        .poly(
          [
            [x - 13 * size, y],
            [x - 6 * size + lean * 0.4, y - up * 0.5 * size],
            [x + lean, y - up * size],
            [x + 8 * size + lean * 0.4, y - up * 0.45 * size],
            [x + 13 * size, y],
          ].flat(),
        )
        .fill({ color, alpha: 0.92 })
      if (size === 1) pen.stroke({ color: INK, width: 3, alpha: 0.7 })
    }
  }
}

export const suddenTree: SpellLook = {
  emblem,
  colors: [...LEAVES, BLOSSOM[1]],
  light: [0.6, 1, 0.75],
  pictures: [...trunk, roots, crown, ...branches.map(({ glass }) => glass)],
  behind: ["sapling", "branch"],
  create({ look, height, width, facing }) {
    const flames = new Graphics()
    if (look === "leaf") {
      const small = glowing(
        [{ points: leafAt(-17, 0, 0, 1), colors: [FLAME[1]], light: 1.6 }],
        FLAME[2],
        18,
      )
      return {
        view: new Container({ children: [flames, small] }),
        draw({ way }, time) {
          small.y = -height / 2
          small.rotation = time * 0.13 * Math.sign(way) + way
          flames.clear()
          const place = { from: -12, to: 12, y: -height / 2, high: 40 }
          drawFlames(flames, place, time, 1)
        },
      }
    }
    if (look === "branch") {
      const cells = Math.round(width / CELL)
      const { glass } =
        branches.find((one) => one.cells === cells) ?? branches[2]
      const inner = glowing(glass, LEAVES[1], 16)
      const view = new Container({ children: [inner, flames] })
      return {
        view,
        draw({ age }, time, { run }) {
          const tree = run.conjured.find((one) => one.look === "tree")
          const grown = popIn(time, 12)
          // It grows out of the trunk, to its side.
          inner.scale.set(facing * Math.max(0.02, grown), 0.3 + 0.7 * grown)
          inner.x = (-facing * width) / 2
          const left = tree ? LASTS - tree.age : 0
          const shaking = left < FADING_STEPS ? Math.sin(time * 1.4) * 0.018 : 0
          view.rotation = shaking * facing
          flames.clear()
          if (!tree || tree.count === 0) return
          const burnt = 1 - left / BURNING_STEPS
          const place = { from: -width / 2, to: width / 2, y: 6, high: 44 }
          drawFlames(flames, place, age, smooth(burnt * 9))
          inner.tint = burnt > 0.3 ? "#c8a0a0" : "#ffffff"
        },
      }
    }
    const pieces = Math.round(height / CELL)
    const stem = new Container()
    for (let i = 0; i < pieces; i += 1) {
      const piece = glowing(trunk[i % 3], LEAVES[1], 12)
      piece.y = -i * PIECE
      // It gets thinner on its way up.
      piece.scale.x = 1 - (0.45 * i) / Math.max(4, pieces)
      stem.addChild(piece)
    }
    const top = glowing(crown, LEAVES[1], 20)
    const foot = glowing(roots, LEAVES[1], 12)
    const mask = new Graphics()
    const view = new Container({ children: [stem, foot, top, flames, mask] })
    stem.mask = mask
    return {
      view,
      draw({ look: now, count }, time) {
        const isGrowing = now === "sapling"
        const grown = isGrowing ? smooth(time / GROWING_STEPS) : 1
        const high = height * grown
        mask
          .clear()
          .rect(-80, -high, 160, high + 20)
          .fill("#ffffff")
        foot.scale.set(isGrowing ? popIn(time, 10) : 1)
        const sway = Math.sin(time * 0.04) * 0.03
        top.y = -high + 14
        top.rotation = sway + (isGrowing ? Math.sin(time) * 0.05 : 0)
        const left = LASTS - time
        const isLast = !isGrowing && left < FADING_STEPS
        top.scale.set(0.35 + 0.65 * grown)
        view.x += isLast ? Math.sin(time * 1.6) * 1.5 : 0
        flames.clear()
        if (count === 0 || isGrowing) return
        const burnt = 1 - left / BURNING_STEPS
        const place = { from: -56, to: 56, y: -high - 8, high: 84 }
        drawFlames(flames, place, time, smooth(burnt * 9))
        const low = { from: -24, to: 24, y: 0, high: 60 }
        drawFlames(flames, low, time, smooth(burnt * 9))
      },
    }
  },
}
