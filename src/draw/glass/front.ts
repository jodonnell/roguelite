import type { Mood } from "@/src/draw/moods/mood"
import type { Box } from "@/src/sim/body"
import { fan, strips } from "./cuts"
import { scatter } from "./noise"
import { box, ellipse, limb } from "./shapes"
import type { Area, Cutter } from "./sheet"

/*
 * A few large dark shapes nearest to the eye. They are in the corners only, where
 * the stone of the room is, and the picture makes way around who fights there.
 */

/** How far shapes come in from the edges, at most: floors stay in sight. */
const DOWN = 250
const UP = 104
/** So far along the edges they get, and so near a way out is in their way. */
const WIDE = 440
const HIGH = 300

type Corner = Readonly<{
  cut: Cutter
  mood: Mood
  /** The corner itself, and which way the room is from there. */
  x: number
  y: number
  way: 1 | -1
  seed: number
}>
type Shape = (corner: Corner) => void

const DARK = { light: 0.13, unlit: 0.85, lead: 6, inner: 3 }

const curtain: Shape = ({ cut, mood, x, y, way }) => {
  for (let i = 3; i >= 0; i -= 1) {
    const from = x + way * i * 62
    const long = DOWN - i * 52
    cut(
      [
        from - way * 40,
        y,
        from + way * 74,
        y,
        from + way * 60,
        y + long * 0.5,
        from + way * 34,
        y + long,
        from + way * 4,
        y + long * 0.86,
        from - way * 40,
        y + long,
      ],
      {
        ...DARK,
        colors: i % 2 ? mood.deep : mood.stone,
        light: 0.12 + i * 0.015,
        isSoft: true,
        cut: strips(0, 40),
      },
    )
  }
  cut(limb([x, y + 88, x + way * 90, y + 108, x + way * 150, y + 70], [9]), {
    ...DARK,
    colors: mood.prop,
    light: 0.2,
  })
}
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
    cut(ellipse(at, y + long, reach, reach * (i % 2 ? 0.7 : 1), 20), {
      ...DARK,
      colors: mood.stone,
      light: 0.17,
      cut: fan(at, y + long, 5),
    })
  }
}
const vines: Shape = ({ cut, mood, x, y, way, seed }) => {
  for (let i = 0; i < 4; i += 1) {
    const at = x + way * (10 + i * 74)
    const long = DOWN * (1 - i * 0.19)
    const spine = [
      at,
      y - 20,
      at + way * 24,
      y + long * 0.35,
      at - way * 4,
      y + long * 0.7,
      at + way * 18,
      y + long,
    ]
    for (let leaf = 1; leaf < 5; leaf += 1) {
      const py = y + (long * leaf) / 5
      const side = (leaf + i) % 2 ? 1 : -1
      const wide = 58 + scatter(leaf, seed + i) * 26
      cut(
        [
          at + 8,
          py,
          at + side * wide * 0.5,
          py - 26,
          at + side * wide,
          py + 14,
          at + side * wide * 0.4,
          py + 22,
        ],
        {
          ...DARK,
          colors: leaf % 2 ? mood.deep : mood.stone,
          light: 0.17,
          isSoft: true,
        },
      )
    }
    cut(limb(spine, [11, 9, 7, 3]), { ...DARK, colors: mood.prop, light: 0.13 })
  }
}
const rafters: Shape = ({ cut, mood, x, y, way }) => {
  cut(limb([x - way * 60, y + DOWN + 30, x + way * 330, y - 40], [27]), {
    ...DARK,
    colors: mood.stone,
    light: 0.17,
    cut: strips(0.7, 130),
  })
  cut(limb([x + way * 26, y - 20, x + way * 26, y + DOWN - 20], [16]), {
    ...DARK,
    colors: mood.prop,
    light: 0.13,
    cut: strips(Math.PI / 2, 110),
  })
  for (let i = 0; i < 3; i += 1)
    cut(ellipse(x + way * 120, y + 104 + i * 13, 48 - i * 4, 19, 20), {
      ...DARK,
      colors: mood.deep,
      light: 0.18,
    })
}
const icicles: Shape = ({ cut, mood, x, y, way, seed }) => {
  for (let i = 0; i < 6; i += 1) {
    const at = x + way * (i * 56 + 6)
    const long = DOWN * (1 - i * 0.15) * (0.72 + 0.28 * scatter(i, seed))
    cut(
      [
        at - 46,
        y - 20,
        at + 46,
        y - 20,
        at + 28,
        y + long * 0.32,
        at + 9,
        y + long * 0.8,
        at,
        y + long,
        at - 9,
        y + long * 0.8,
        at - 28,
        y + long * 0.32,
      ],
      {
        ...DARK,
        colors: i % 2 ? mood.deep : mood.stone,
        light: 0.16,
        isSoft: true,
        cut: strips(Math.PI / 2, 60),
      },
    )
  }
}

const railing: Shape = ({ cut, mood, x, y, way }) => {
  for (let i = 0; i < 6; i += 1) {
    const at = x + way * (24 + i * 62)
    const high = UP - 18 - (i % 2) * 24 - i * 5
    cut(limb([at, y + 20, at, y - high], [8]), { ...DARK, colors: mood.prop })
    cut(
      [
        at - 15,
        y - high + 8,
        at,
        y - high - 26,
        at + 15,
        y - high + 8,
        at,
        y - high + 20,
      ],
      { ...DARK, colors: mood.stone, light: 0.18 },
    )
  }
  cut(limb([x, y - 38, x + way * 370, y - 26], [8]), {
    ...DARK,
    colors: mood.prop,
    cut: strips(0, 110),
  })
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
const ferns: Shape = ({ cut, mood, x, y, way }) => {
  for (let i = 0; i < 6; i += 1) {
    const lean = way * (i * 46 - 20)
    const high = UP * (1 - Math.abs(i - 1.5) * 0.14)
    cut(
      [
        x + way * i * 40 - 20,
        y + 30,
        x + lean + way * 8,
        y - high * 0.6,
        x + lean + way * 62,
        y - high,
        x + lean + way * 58,
        y - high * 0.4,
        x + way * i * 40 + 26,
        y + 30,
      ],
      {
        ...DARK,
        colors: i % 2 ? mood.deep : mood.stone,
        light: 0.17,
        isSoft: true,
        cut: strips(0, 48),
      },
    )
  }
}
const toadstools: Shape = ({ cut, mood, x, y, way }) => {
  for (const [at, size, high] of [
    [230, 46, 48],
    [140, 58, 66],
    [34, 84, UP - 34],
  ]) {
    const middle = x + way * at
    cut(limb([middle, y + 30, middle, y - high], [size * 0.24]), {
      ...DARK,
      colors: mood.prop,
    })
    cut(
      [
        middle - size,
        y - high + 12,
        middle - size * 0.6,
        y - high - size * 0.3,
        middle,
        y - high - size * 0.42,
        middle + size * 0.6,
        y - high - size * 0.3,
        middle + size,
        y - high + 12,
      ],
      {
        ...DARK,
        colors: mood.stone,
        light: 0.18,
        cut: fan(middle, y, 14),
        isSoft: true,
      },
    )
  }
}

const SHAPES: Record<Mood["edge"], readonly [above: Shape, below: Shape]> = {
  corbels: [curtain, railing],
  bricks: [ladles, jugs],
  roots: [vines, ferns],
  eaves: [rafters, jugs],
  drips: [icicles, toadstools],
}

/** `area` is all of the sheet, and `edge` how far it goes beyond the room. */
export const cutFront = (
  cut: Cutter,
  mood: Mood,
  seed: number,
  { x, y, width, height }: Area,
  edge: number,
  /** Nothing stands in front of these. */
  ways: readonly Box[],
) => {
  const [above, below] = SHAPES[mood.edge]
  const options = { cut, mood, seed }
  const left = x + edge
  const right = x + width - edge
  for (const [shape, py] of [
    [above, y + edge - 12],
    [below, y + height - edge + 12],
  ] as const) {
    for (const [px, way] of [
      [left, 1],
      [right, -1],
    ] as const) {
      const isInWay = ways.some(
        ({ left: from, right: to, top, bottom }) =>
          Math.min(Math.abs(from - px), Math.abs(to - px)) < WIDE &&
          Math.min(Math.abs(top - py), Math.abs(bottom - py)) < HIGH,
      )
      if (!isInWay) shape({ ...options, x: px, y: py, way })
    }
  }
}
