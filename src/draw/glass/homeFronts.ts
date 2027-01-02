import type { Mood } from "@/src/draw/moods/mood"
import { bricks, fan, shards, strips } from "./cuts"
import { scatter } from "./noise"
import { box, ellipse, limb } from "./shapes"
import type { Cutter } from "./sheet"

/*
 * What hangs and stands nearest to the eye in each part of the castle: large and dark,
 * and known by its outline alone.
 */

/** How far shapes come in from the edges, at most: floors stay in sight. */
export const DOWN = 250
export const UP = 104

type Corner = Readonly<{
  cut: Cutter
  mood: Mood
  /** The corner itself, and which way the room is from there. */
  x: number
  y: number
  way: 1 | -1
  seed: number
}>
export type Shape = (corner: Corner) => void

export const DARK = { light: 0.13, unlit: 0.85, lead: 6, inner: 3 }
/**
 * A little more of its color, for what a part is known by. What one plays with is twice
 * as bright: nobody is to take any of this for something that is there.
 */
const TOLD = { ...DARK, light: 0.24, unlit: 0.8 }

const ladles: Shape = ({ cut, mood, x, y, way, seed }) => {
  cut(box(x - (way < 0 ? 330 : 0), y + 20, 330, 16), {
    ...DARK,
    colors: mood.prop,
    light: 0.16,
  })
  for (let i = 0; i < 4; i += 1) {
    const at = x + way * (36 + i * 78)
    const long = DOWN - 60 - i * 34 - scatter(i, seed) * 26
    const reach = 40 - i * 5
    cut(limb([at, y + 30, at, y + long - reach], [6]), {
      ...DARK,
      colors: mood.prop,
    })
    // Seen from the side: whole rounds of copper looked like coins.
    const bowl = Array.from({ length: 11 }, (_, turn) => [
      at + Math.cos((turn / 10) * Math.PI) * reach,
      y + long + Math.sin((turn / 10) * Math.PI) * reach * (i % 2 ? 1.1 : 0.8),
    ]).flat()
    cut([at - reach - 6, y + long - 9, at + reach + 6, y + long - 9, ...bowl], {
      ...TOLD,
      colors: ["#a8643c", "#985a38"],
    })
  }
}
const jugs: Shape = ({ cut, mood, x, y, way }) => {
  for (const [at, wide, high] of [
    [250, 40, 58],
    [156, 52, 78],
    [46, 66, UP],
  ]) {
    const middle = x + way * at
    cut(
      [
        middle - wide * 0.7,
        y + 30,
        middle - wide,
        y - high * 0.4,
        middle - wide * 0.45,
        y - high * 0.8,
        middle - wide * 0.55,
        y - high,
        middle + wide * 0.55,
        y - high,
        middle + wide * 0.45,
        y - high * 0.8,
        middle + wide,
        y - high * 0.4,
        middle + wide * 0.7,
        y + 30,
      ],
      {
        ...DARK,
        colors: mood.stone,
        light: 0.16,
        cut: strips(Math.PI / 2, 40),
      },
    )
  }
}

const COVERS = [
  ["#3a58c0", "#3450b4"],
  ["#5a48b0", "#5040a4"],
  ["#2f7aa8", "#2a6e9a"],
  ["#4a6ad0", "#4260c4"],
]
/** A shelf over one's head, and the ribbons of all that nobody has read to the end. */
const overdueBooks: Shape = ({ cut, mood, x, y, way, seed }) => {
  const shelf = y + 176
  let at = 0
  for (let i = 0; i < 6; i += 1) {
    const wide = 40 + scatter(i, seed) * 22
    const high = 116 + scatter(i, seed + 3) * 44
    const lean = i === 5 ? 34 : 0
    const [from, to] = [x + way * at, x + way * (at + wide)]
    cut(
      [
        from + way * lean * -0.2,
        shelf,
        to,
        shelf,
        to - way * lean,
        shelf - high,
        from - way * lean,
        shelf - high + lean * 0.3,
      ],
      {
        ...TOLD,
        colors: COVERS[i % COVERS.length],
        cut: (_, py) =>
          py < shelf - high + 26 || (py > shelf - 34 && py < shelf - 20)
            ? 1
            : 0,
      },
    )
    if (i % 2 === 0) {
      const ribbon = (from + to) / 2
      const long = 44 + scatter(i, seed + 7) * 34
      cut(
        [
          ribbon - 8,
          shelf,
          ribbon + 8,
          shelf,
          ribbon + 9,
          shelf + long,
          ribbon,
          shelf + long - 12,
          ribbon - 9,
          shelf + long,
        ],
        { ...TOLD, colors: ["#7fe0d2"], lead: 4 },
      )
    }
    at += wide
  }
  cut(box(x - (way < 0 ? 350 : 40), shelf, 390, 20), {
    ...DARK,
    colors: mood.prop,
    light: 0.18,
    cut: strips(0, 100),
  })
}
const pileOfBooks: Shape = ({ cut, x, y, way, seed }) => {
  let top = y + 20
  for (let i = 0; i < 4; i += 1) {
    const high = 30
    const wide = 300 - i * 52 + scatter(i, seed) * 30
    const from = x + way * (scatter(i, seed + 2) * 26 - 30)
    const to = from + way * wide
    cut([from, top, to, top, to, top - high, from, top - high], {
      ...TOLD,
      colors: COVERS[(i + 1) % COVERS.length],
      light: 0.2,
      cut: strips(0, 150),
    })
    top -= high
  }
}

/** All of it is pale, so it gets less light than the rest. */
const LINEN_LIGHT = 0.26
const LINEN = [
  ["#f0d8dc", "#e4c8d0"],
  ["#d8b4d0", "#cca8c6"],
  ["#f4e4c8", "#e8d6ba"],
]
/** A line across the corner, with what is still damp. */
const washing: Shape = ({ cut, mood, x, y, way }) => {
  const lineAt = (at: number) => y + 40 + 62 * Math.sin((at / 420) * Math.PI)
  const px = (at: number) => x + way * at
  const cloth = (
    points: readonly (readonly [number, number])[],
    colors: readonly string[],
  ) =>
    cut(
      points.flatMap(([at, down]) => [px(at), lineAt(at) + down]),
      {
        ...TOLD,
        light: LINEN_LIGHT,
        colors,
        isSoft: true,
        cut: strips(Math.PI / 2 - 0.3, 34),
      },
    )
  // A nightshirt with its arms up, a stocking and a pillowcase
  cloth(
    [
      [18, 0],
      [40, 34],
      [46, 132],
      [128, 136],
      [126, 36],
      [148, -4],
      [122, -2],
      [84, 14],
      [44, 0],
    ],
    LINEN[0],
  )
  cloth(
    [
      [176, 0],
      [178, 70],
      [170, 104],
      [212, 112],
      [226, 92],
      [206, 72],
      [206, 0],
    ],
    LINEN[1],
  )
  cloth(
    [
      [240, 0],
      [246, 60],
      [240, 92],
      [322, 86],
      [318, 40],
      [322, 0],
    ],
    LINEN[2],
  )
  const rope = [-30, 80, 180, 280, 400]
  cut(
    limb(
      rope.flatMap((at) => [px(at), lineAt(Math.max(0, at))]),
      [5],
    ),
    { ...DARK, colors: mood.prop, light: 0.2, lead: 4 },
  )
  for (const at of [30, 134, 182, 200, 248, 314]) {
    cut(box(px(at) - 6, lineAt(at) - 14, 12, 32), {
      ...TOLD,
      colors: ["#d0a070"],
      light: 0.2,
      lead: 4,
    })
  }
}
const basket: Shape = ({ cut, x, y, way }) => {
  const middle = x + way * 120
  for (const [at, wide, high] of [
    [-50, 60, UP],
    [40, 74, UP - 12],
  ]) {
    cut(ellipse(middle + at, y - high + 40, wide, 42, 20), {
      ...TOLD,
      light: LINEN_LIGHT,
      colors: LINEN[at < 0 ? 0 : 2],
      cut: shards(46, 5),
    })
  }
  cut(
    [
      middle - 120,
      y - 48,
      middle + 120,
      y - 48,
      middle + 96,
      y + 30,
      middle - 96,
      y + 30,
    ],
    {
      ...TOLD,
      colors: ["#a87850", "#986a46"],
      light: 0.19,
      cut: bricks(38, 19, 3),
    },
  )
}

const SLATES = ["#2f6a70", "#377880", "#285c64"]
/** The edge of a roof, tile over tile, and its gutter. */
const eaves: Shape = ({ cut, mood, x, y, way }) => {
  const wide = 74
  for (let row = 2; row >= 0; row -= 1) {
    const top = y - 30 + row * 50
    for (let i = 0; i < 6 - row; i += 1) {
      const at = x + way * (i * wide - 40 + (row % 2) * 34)
      cut(
        [
          at,
          top,
          at + way * wide,
          top,
          at + way * wide,
          top + 40,
          at + way * wide * 0.8,
          top + 66,
          at + way * wide * 0.5,
          top + 76,
          at + way * wide * 0.2,
          top + 66,
          at,
          top + 40,
        ],
        { ...TOLD, colors: [SLATES[(i + row) % 3]], light: 0.22 + row * 0.02 },
      )
    }
  }
  // It has a mouth like a fish, for the rain.
  const [px, py] = [x + way * 292, y + 104]
  cut(
    [
      x - way * 40,
      y + 158,
      px,
      py + 22,
      px + way * 64,
      py - 8,
      px + way * 48,
      py + 18,
      px + way * 70,
      py + 40,
      px,
      py + 56,
      x - way * 40,
      y + 192,
    ],
    { ...TOLD, colors: ["#5aa89c", "#4c988e"], cut: strips(0, 70) },
  )
  cut(ellipse(px + way * 14, py + 20, 6, 6, 10), {
    ...DARK,
    colors: mood.deep,
    lead: 3,
  })
}
const pots: Shape = ({ cut, mood, x, y, way }) => {
  cut(box(x - (way < 0 ? 300 : 30), y - 34, 330, 70), {
    ...DARK,
    colors: mood.stone,
    light: 0.18,
    cut: bricks(58, 23, 4),
  })
  for (const [at, wide, high] of [
    [50, 38, UP],
    [146, 30, 88],
    [232, 38, 98],
  ]) {
    const px = x + way * at
    cut(
      [
        px - wide,
        y - 30,
        px - wide * 0.7,
        y - high + 14,
        px + wide * 0.7,
        y - high + 14,
        px + wide,
        y - 30,
      ],
      { ...TOLD, colors: ["#b87848", "#a86c40"], cut: strips(Math.PI / 2, 24) },
    )
    cut(box(px - wide, y - high, wide * 2, 17), {
      ...TOLD,
      colors: ["#c88a54"],
      light: 0.26,
    })
  }
}

const PAPER = ["#e8d8a8", "#d8c694", "#f0e2b8"]
/** Slips on strings, hung up until the ink is dry. */
const slips: Shape = ({ cut, mood, x, y, way, seed }) => {
  for (let i = 0; i < 5; i += 1) {
    const at = x + way * (34 + i * 70)
    const long = DOWN - 70 - i * 30 - scatter(i, seed) * 40
    const turn = (scatter(i, seed + 4) - 0.5) * 18
    cut(limb([at, y - 20, at, y + long - 80], [3]), {
      ...DARK,
      colors: mood.prop,
      light: 0.2,
      lead: 3,
    })
    cut(
      [
        at - 27,
        y + long - 84 + turn,
        at + 27,
        y + long - 84 - turn,
        at + 30,
        y + long + 14 - turn,
        at + 10,
        y + long + 26,
        at - 25,
        y + long + 10 + turn,
      ],
      {
        ...TOLD,
        colors: PAPER,
        light: 0.22,
        // Lines that somebody has written
        cut: (_, py) => Math.floor((py - y) / 17),
      },
    )
    cut(box(at - 8, y + long - 96, 16, 26), {
      ...DARK,
      colors: mood.deep,
      lead: 4,
    })
  }
}
const inkwell: Shape = ({ cut, mood, x, y, way }) => {
  const px = x + way * 96
  // Its quill is as long as the corner is high.
  cut(
    limb(
      [
        px,
        y - 44,
        px + way * 60,
        y - 74,
        px + way * 150,
        y - 98,
        px + way * 250,
        y - UP,
      ],
      [4, 20, 25, 3],
    ),
    { ...TOLD, colors: PAPER, light: 0.22, cut: strips(1.2 * way, 22) },
  )
  cut(
    [
      px - 84,
      y + 30,
      px - 76,
      y - 30,
      px - 34,
      y - 54,
      px + 34,
      y - 54,
      px + 76,
      y - 30,
      px + 84,
      y + 30,
    ],
    { ...DARK, colors: mood.stone, light: 0.19, cut: fan(px, y + 60, 12) },
  )
  cut(box(px - 42, y - 68, 84, 19), { ...TOLD, colors: ["#c8a868"] })
}

const FRONTS: readonly (readonly [above: Shape, below: Shape])[] = [
  [ladles, jugs],
  [overdueBooks, pileOfBooks],
  [washing, basket],
  [eaves, pots],
  [slips, inkwell],
]
export const shapesOf = (part: number) => FRONTS[part]
