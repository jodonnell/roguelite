import { bricks, fan, shards } from "@/src/draw/glass/cuts"
import { scatter } from "@/src/draw/glass/noise"
import { box, ellipse, type Points } from "@/src/draw/glass/shapes"
import type { Cutter } from "@/src/draw/glass/sheet"
import { FAR } from "./mood"

/*
 * What the world outside of the windows is made of. All of it is far away: its
 * lead is thin, and it has few colors at a time.
 */

type Colors = readonly string[]

/** The whole sky, lightest around a place. */
export const fillSky = (
  cut: Cutter,
  colors: Colors,
  { x, y, glow }: Readonly<{ x: number; y: number; glow: number }>,
  size = 210,
) =>
  cut(box(0, 0, FAR.width, FAR.height), {
    colors,
    light: (px, py) =>
      0.42 + glow * Math.exp(-((px - x) ** 2 + (py - y) ** 2) / 320000),
    cut: fan(x, y, 18, [size, size * 1.7, size * 2.7, size * 4]),
    inner: 3,
  })

/** A ridge through some heights, evenly from the left to the right. */
export const ridge = (
  cut: Cutter,
  heights: readonly number[],
  colors: Colors,
  light: number,
  size = 130,
) => {
  const step = FAR.width / (heights.length - 1)
  const points = heights.flatMap((y, i) => [i * step, y])
  cut(
    [
      -300,
      FAR.height + 300,
      -300,
      heights[0],
      ...points,
      FAR.width + 300,
      heights.at(-1) ?? 0,
      FAR.width + 300,
      FAR.height + 300,
    ],
    {
      colors,
      light: (_, y) => light * (1.25 - (y / FAR.height) * 0.45),
      cut: shards(size, heights.length),
      isSoft: true,
      inner: 3,
      lead: 6,
    },
  )
}

export const star = (x: number, y: number, size: number): Points =>
  Array.from({ length: 8 }, (_, i) => {
    const turn = (i / 8) * Math.PI * 2 - Math.PI / 2
    const far = i % 2 ? size * 0.36 : size
    return [x + Math.cos(turn) * far, y + Math.sin(turn) * far]
  }).flat()

export const cloud = (
  cut: Cutter,
  x: number,
  y: number,
  size: number,
  colors: Colors,
  light: number,
) => {
  for (const [right, down, part] of [
    [-1.25, 0.12, 0.5],
    [1.2, 0.16, 0.46],
    [-0.55, -0.16, 0.72],
    [0.5, -0.06, 0.66],
    [0, 0.16, 0.8],
  ]) {
    const reach = size * part
    cut(
      ellipse(x + right * size, y + down * size, reach * 1.25, reach * 0.72),
      {
        colors,
        light,
        cut: fan(x + right * size, y + size * 0.6, 9),
        inner: 2.6,
        lead: 5,
      },
    )
  }
}

type Tower = Readonly<{
  x: number
  /** Where it ends below, and how high it is. */
  y: number
  width: number
  height: number
  roof: "cone" | "onion" | "crown" | "hat"
  wall: Colors
  tile: Colors
  /** What burns in its windows, if somebody is at home. */
  lamp?: Colors
  light: number
}>

/** A tower of the castle, far away. No two of them stand quite straight. */
export const tower = (cut: Cutter, options: Tower) => {
  const { x, y, width, height, roof, wall, tile, lamp, light } = options
  const top = y - height
  const half = width / 2
  const lean = (scatter(x, height) - 0.5) * width * 0.3
  const at = (px: number, py: number) => [
    x + px + lean * ((y - py) / height),
    py,
  ]
  cut(
    [
      ...at(-half * 1.12, y),
      ...at(-half * 0.9, top),
      ...at(half * 0.9, top),
      ...at(half * 1.12, y),
    ],
    { colors: wall, light, cut: bricks(width * 0.62, 58, x), inner: 2.4 },
  )
  cut(
    [
      ...at(-half * 1.2, top + 8),
      ...at(-half * 1.3, top - 22),
      ...at(half * 1.3, top - 22),
      ...at(half * 1.2, top + 8),
    ],
    { colors: wall, light: light * 1.25, lead: 4 },
  )
  const eave = top - 22
  const roofs = {
    cone: [-1.42, 0, 0.12, -3.4, 1.42, 0],
    hat: [
      -1.6, 0, -0.7, -1.1, -0.3, -2.5, 0.75, -3.1, 0.3, -2.1, 0.7, -1.1, 1.6, 0,
    ],
    onion: [
      -0.9, 0, -1.42, -0.8, -0.95, -1.6, -0.2, -2.1, 0, -3, 0.2, -2.1, 0.95,
      -1.6, 1.42, -0.8, 0.9, 0,
    ],
    crown: [
      -1.3, 0, -1.4, -1, -0.8, -0.5, -0.45, -1.3, 0, -0.55, 0.45, -1.3, 0.8,
      -0.5, 1.4, -1, 1.3, 0,
    ],
  }
  const points = roofs[roof].map((value, i) =>
    i % 2 ? eave + value * half : x + lean + value * half,
  )
  cut(points, {
    colors: tile,
    light: light * 1.15,
    cut: fan(x + lean, eave - half * 3.4, 26, [half * 1.2, half * 2.2]),
    isSoft: roof === "onion",
    inner: 2.4,
  })
  if (!lamp) return
  const rows = Math.max(1, Math.floor(height / 190))
  for (let row = 0; row < rows; row += 1) {
    const [middle, down] = at(
      ((row % 2) - 0.5) * half * 0.5,
      top + 60 + row * 150,
    )
    cut(ellipse(middle, down, width * 0.11, width * 0.19, 14), {
      colors: lamp,
      light: 1.05,
      lead: 4.5,
    })
  }
}

/** A wall between two towers, on arches. */
export const viaduct = (
  cut: Cutter,
  from: number,
  to: number,
  y: number,
  bottom: number,
  colors: Colors,
  light: number,
) => {
  const count = Math.max(1, Math.round((to - from) / 130))
  const wide = (to - from) / count
  cut(box(from, y, to - from, 34), {
    colors,
    light: light * 1.2,
    cut: bricks(70, 34),
    inner: 2.2,
  })
  for (let i = 0; i < count; i += 1) {
    const left = from + i * wide
    const arc = Array.from({ length: 11 }, (_, step) => {
      const turn = Math.PI - (step / 10) * Math.PI
      return [
        left + wide / 2 + Math.cos(turn) * wide * 0.38,
        y + 34 + wide * 0.44 - Math.sin(turn) * wide * 0.38,
      ]
    }).flat()
    cut(
      [
        left,
        y + 34,
        left,
        bottom,
        left + wide * 0.12,
        bottom,
        ...arc,
        left + wide * 0.88,
        bottom,
        left + wide,
        bottom,
        left + wide,
        y + 34,
      ],
      { colors, light, cut: bricks(80, 60, i), inner: 2.2 },
    )
  }
}
