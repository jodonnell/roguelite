import { bricks, fan, shards } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import {
  at,
  beam,
  cells,
  glow,
  level,
  range,
  slab,
  UNDER_LIP,
  upright,
} from "./tools"

const GILT = ["#8a7058", "#947a5e", "#7e6654"]
const PEARL = ["#8088a8", "#8a92b0", "#7680a2"]
const VELVET = ["#5a3a74", "#643f7c", "#50346c"]
const inHall = glow(32, 12, 22, 0.28, 0.5)
const PIT = ["#26344e", "#2c3a56", "#222e48", "#32405a"]

/** Where the foot of a window is, and where the couple in it stands. */
const SILL = 23.2
const ROSE = ["#c86a94", "#b85c90", "#d47c98"]
const COAT = ["#222250", "#2a2858"]

type Step = Readonly<{
  /** The middle of the window. */
  x: number
  /** How high the moon is by then. */
  moon: number
  /** Which way the couple looks, and how far it leans. */
  facing: 1 | -1
  lean: number
  foot: number
}>

/** One waltz, from window to window. The moon goes up and down with it. */
const WALTZ: readonly Step[] = [
  { x: 19.4, moon: 13.6, facing: 1, lean: -0.02, foot: 23 },
  { x: 26, moon: 10.4, facing: -1, lean: 0.2, foot: 20.9 },
  { x: 38, moon: 10.4, facing: 1, lean: -0.2, foot: 23 },
  { x: 44.6, moon: 13.6, facing: -1, lean: 0.1, foot: 23 },
]

/** Two who dance, as shadows on the glass. Only her gown still has its color. */
const couple = (cut: Cutter, { x, facing, lean, foot }: Step) => {
  const put = (points: readonly number[]) =>
    points.flatMap((_, i) => {
      if (i % 2) return []
      const [px, py] = [points[i] * facing, points[i + 1]]
      return [x + px - py * lean, foot + py + px * lean * 0.4]
    })
  const coat = { colors: COAT, light: 0.4, unlit: 0.8, shines: true, lead: 4 }
  const line = (points: readonly number[], wide: number) =>
    beam(cut, put(points), wide, coat)
  // His legs and his tails
  line([-0.9, -2.6, -1.2, -0.1, -0.8, 0], 9)
  line([-0.6, -2.6, -0.4, -0.1, 0, 0], 9)
  cut(
    cells(
      ...put([
        -1.2, -5, -0.3, -5.1, -0.1, -3.4, -0.4, -2.3, -1.1, -2.2, -1.8, -1.1,
        -1.5, -3,
      ]),
    ),
    { ...coat, isSoft: true },
  )
  // Her gown swings out the other way.
  cut(
    cells(
      ...put([
        0.1, -5, 0.7, -5, 0.5, -3.7, 1.1, -2.2, 2.1, -0.3, 1, 0, -0.3, -0.1, 0,
        -2.2, 0.1, -3.7,
      ]),
    ),
    {
      colors: ROSE,
      light: 0.44,
      unlit: 0.6,
      shines: true,
      isSoft: true,
      cut: fan(at(x + 0.3 * facing), at(foot - 5.4), 34),
      lead: 5,
    },
  )
  line([-0.9, -4.7, -0.1, -4.3, 0.5, -4.2], 7)
  line([0.3, -4.7, 1.1, -4.9, 1.7, -5.7], 5)
  for (const [px, py, size] of [
    [-0.55, -5.65, 0.46],
    [0.42, -5.45, 0.42],
    [0.84, -5.8, 0.24],
  ]) {
    const [hx, hy] = put([px, py])
    cut(ellipse(at(hx), at(hy), at(size)), coat)
  }
}

/** A window to the floor, with the evening behind it, and curtains that are half drawn. */
const tallWindow = (cut: Cutter, step: Step) => {
  const { x, moon } = step
  cut(arch(at(x), at(SILL + 0.2), at(5), at(17)), {
    colors: GILT,
    light: 0.42,
    lead: 7,
  })
  const sky = { light: 0.46, unlit: 0.62, shines: true, lead: 3.4, inner: 3 }
  const rays = fan(at(x), at(moon), 14)
  cut(arch(at(x), at(SILL), at(4.3), at(16.4)), {
    ...sky,
    colors: ["#3c549e", "#4660a8", "#364c94"],
    cut: rays,
  })
  // It is still light over the garden.
  for (const [top, colors] of [
    [15.4, ["#6a5ca8", "#745eaa"]],
    [18.4, ["#a06a9e", "#a8709a"]],
    [20.8, ["#d89a86", "#e0a888"]],
  ] as const) {
    slab(cut, [x - 2.15, top, x + 2.15, SILL], { ...sky, colors, cut: rays })
  }
  cut(ellipse(at(x), at(moon), at(1.5)), {
    colors: ["#f4e0a8", "#ecd498"],
    light: 0.86,
    unlit: 0.3,
    shines: true,
    cut: fan(at(x - 0.5), at(moon + 0.4), 7, [at(0.9)]),
    lead: 6,
  })
  couple(cut, step)
  for (const side of [-1, 1]) {
    cut(
      cells(
        x + side * 3,
        6.4,
        x + side * 0.5,
        6.6,
        x + side * 1.2,
        12,
        x + side * 2.1,
        15.6,
        x + side * 1.7,
        23.6,
        x + side * 3.1,
        23.6,
      ),
      {
        colors: VELVET,
        isSoft: true,
        light: 0.44,
        unlit: 0.62,
        cut: fan(at(x + side * 3), at(-4), 150),
        lead: 5,
      },
    )
  }
}

/** What a gallery rests on. */
const gallery = (
  cut: Cutter,
  left: number,
  right: number,
  row: number,
  posts: readonly number[],
) => {
  slab(cut, [left, row + 0.22, right, row + 0.66], {
    colors: GILT,
    light: 0.5,
    cut: upright(60),
  })
  for (const x of posts) {
    beam(cut, [x, row + 0.6, x, 24], 13, {
      colors: PEARL,
      light: 0.42,
      cut: level(180),
    })
    cut(
      cells(
        x - 0.7,
        row + 0.6,
        x + 0.7,
        row + 0.6,
        x + 0.24,
        row + 1.6,
        x - 0.24,
        row + 1.6,
      ),
      {
        colors: PEARL,
        light: 0.5,
        lead: 4,
      },
    )
  }
}

/** A flight of stairs, of which only the landings hold. */
const landing = (cut: Cutter, left: number, right: number, row: number) =>
  slab(cut, [left, row + 0.2, right, row + 0.52], {
    colors: GILT,
    light: 0.48,
    cut: upright(75),
  })

/** The band has left its things where they were when the music stopped. */
const band = (cut: Cutter) => {
  const wood = {
    colors: ["#8a5a3c", "#946244", "#7e5038"],
    light: 0.48,
    unlit: 0.64,
    lead: 6,
  }
  // A bass viol, leaning on the wall
  cut(
    cells(
      25.4,
      33.8,
      23.8,
      32.8,
      24,
      31.2,
      24.8,
      30.2,
      24.2,
      29,
      25.2,
      27.9,
      26.6,
      28.2,
      27.2,
      29.4,
      26.6,
      30.4,
      27.6,
      31.6,
      27.4,
      33.2,
    ),
    { ...wood, isSoft: true, cut: strips2(25.6, 31) },
  )
  const ebony = { colors: ["#54405a"], light: 0.5, lead: 4 }
  beam(cut, [25.65, 30, 25.9, 25.7], 11, ebony)
  beam(cut, [25.4, 25.5, 26.5, 25.7], 9, ebony)
  beam(cut, [25, 32.1, 26.2, 32.1], 8, ebony)
  // A harp. Its strings go from the neck to the board, as long as there is room.
  for (const x of [46.3, 47.1, 47.9, 48.7, 49.5, 50.2]) {
    const long = (51.1 - x) / 5.6
    beam(cut, [x, 27.6, x + 2.2 * long, 27.6 + 6.4 * long], 2.2, {
      colors: ["#c8ccd8"],
      light: 0.6,
      lead: 1.6,
    })
  }
  beam(cut, [51, 27.6, 47.6, 33.9], 17, { ...wood, cut: level(64) })
  beam(cut, [47.6, 33.9, 45.4, 27.4], 11, { ...wood, cut: level(70) })
  beam(cut, [45.4, 27.4, 47.4, 26.8, 49.4, 27.9, 51, 27.6], [14, 11, 10, 13], {
    ...wood,
  })
  // A great drum
  cut(ellipse(at(35), at(32), at(1.9)), {
    ...wood,
    cut: fan(at(35), at(32), 14),
  })
  cut(ellipse(at(35), at(32), at(1.55)), {
    colors: ["#a89c94", "#b4a89c"],
    light: 0.5,
    unlit: 0.62,
    cut: shards(88, 3),
    lead: 5,
  })
  // Stands, with the last page still on them
  for (const x of [21.4, 30.4, 40, 53.6]) {
    for (const [foot, up] of [
      [-0.6, 33.2],
      [0.6, 33.2],
      [0, 31.2],
    ]) {
      beam(cut, [x + foot, 34, x, up], 4, {
        colors: PEARL,
        light: 0.42,
        lead: 3.4,
      })
    }
    for (const side of [-1, 1]) {
      cut(
        cells(x, 30.2, x + side * 1.05, 29.9, x + side * 1.05, 31.1, x, 31.4),
        { colors: ["#b8b4ac", "#c4c0b4"], light: 0.5, cut: level(24), lead: 4 },
      )
    }
    beam(cut, [x - 1.15, 31.25, x, 31.5, x + 1.15, 31.25], 6, {
      ...wood,
      lead: 3.4,
    })
  }
}
const strips2 = (x: number, y: number) => (px: number, py: number) =>
  Math.hypot(px - at(x), py - at(y)) < 26 ? 1 : px < at(x) ? 2 : 3

export const danceFloor: Character = {
  hues: {
    wall: ["#33305e", "#3b3666", "#2e2e5a", "#443a68"],
    column: ["#625c94", "#6c669c"],
    niche: ["#4c4880", "#565088"],
    deep: ["#22224a", "#2a2850"],
  },
  stone: ["#2e2a50", "#363058", "#2a284c", "#3e345a"],
  window: null,
  windowsAt: [
    { x: 32, y: 4.6 },
    { x: 3.2, y: 21 },
    { x: 60.8, y: 21 },
  ],
  shine: { x: at(32), y: at(12) },
  sun: { x: at(20), y: -460 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  boards: ["#b08cae", "#bc98b8", "#a4809f"],
  hasRoses: false,
  back(cut) {
    slab(cut, [1, 0, 63, 24], {
      colors: ["#3a3870", "#443f78", "#35346a", "#4c447a"],
      light: inHall,
      unlit: 0.62,
      cut: (x, y) =>
        Math.floor(x / 150) * 60 +
        Math.floor((y + (Math.floor(x / 150) % 2) * 75) / 150),
      inner: 2.4,
    })
    for (const step of WALTZ) tallWindow(cut, step)
    // A mirror between them, gone blind
    cut(ellipse(at(32), at(12.4), at(2.1), at(3.4)), {
      colors: GILT,
      light: 0.46,
      cut: fan(at(32), at(12.4), 18),
      lead: 6,
    })
    cut(ellipse(at(32), at(12.4), at(1.7), at(2.9)), {
      colors: ["#6c7c9c", "#788aa8", "#627292"],
      light: 0.48,
      unlit: 0.6,
      cut: shards(110, 6),
      lead: 5,
    })
    gallery(cut, 4, 13, 9, [5.4, 11.6])
    gallery(cut, 5, 15, 15, [6.2, 13.8])
    gallery(cut, 49, 59, 15, [50.2, 57.4])
    gallery(cut, 50, 59, 9, [51.6, 57.8])
    for (const [left, right, row] of [
      [7, 13, 4],
      [1, 8, 6],
      [1, 7, 12],
      [1, 7, 18],
      [5, 10, 21],
      [57, 63, 12],
      [57, 63, 18],
      [54, 59, 21],
    ])
      landing(cut, left, right, row)
    for (const [x, y, u, v] of [
      [2, 6.4, 7.6, 4.4],
      [2, 12.4, 5.4, 9.4],
      [2, 18.4, 5.6, 15.4],
      [9.6, 23.8, 5.4, 18.4],
      [62, 12.4, 58.6, 9.4],
      [62, 18.4, 58.4, 15.4],
      [54.4, 23.8, 58.6, 18.4],
    ])
      beam(cut, [x, y, u, v], 9, { colors: GILT, light: 0.4 })
    // Under the floor it is another color: blue, and still
    slab(cut, [16, 25, 63, 34], {
      colors: PIT,
      light: glow(36, 34, 18, 0.32, 0.5),
      unlit: 0.62,
      cut: bricks(170, 90, 6),
    })
    range(19, 55, 4).forEach((x) =>
      cut(arch(at(x + 1.6), at(34), at(2.8), at(6.4)), {
        colors: ["#1e2a44", "#24304c"],
        light: 0.36,
        cut: shards(120, x),
        lead: 4.4,
      }),
    )
    band(cut)
    for (const row of [26, 28, 31]) landing(cut, 57, 63, row)
    beam(cut, [57.4, 34, 57.4, 24.4], 9, { colors: GILT, cut: level(150) })
  },
  front(cut) {
    // The parquet goes on beside the boards that will give way.
    for (const [left, right] of [
      [0, 29],
      [37, 57],
      [61, 64],
    ])
      slab(cut, [left, 24 + UNDER_LIP, right, 24.85], {
        colors: ["#7a5244", "#845a48", "#704a42", "#8e644c"],
        light: 0.44,
        cut: bricks(52, 17, left),
        inner: 2.4,
      })
    // Where the conductor stood
    slab(cut, [25, 21 + UNDER_LIP, 29, 24], {
      colors: ["#6a4a80", "#745288", "#604276"],
      light: 0.5,
      cut: upright(60),
      lead: 6,
    })
    slab(cut, [25, 23.4, 29, 23.8], {
      colors: GILT,
      light: 0.5,
      cut: upright(30),
    })
  },
}
