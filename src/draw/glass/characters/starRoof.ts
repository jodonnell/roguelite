import { fan, shards } from "../cuts"
import { scatter } from "../noise"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, UNDER_LIP } from "./tools"

const MOON = { x: 6.2, y: 4.4 }
const FAR = ["#2c2a5e", "#343168", "#262454"]
const NEAR = ["#26224c", "#2e2958", "#201d42"]
const COPPER = ["#4f8a80", "#5a978c", "#447a72"]
const byMoon = glow(MOON.x, MOON.y, 15, 0.3, 0.6)

/** Rings of night around the moon, each cut into long panes. */
const night = (x: number, y: number) => {
  const [across, down] = [x - at(MOON.x), (y - at(MOON.y)) * 1.15]
  const far = Math.hypot(across, down)
  const ring = Math.floor(far / 104)
  const count = 7 + ring * 4
  const turn = Math.atan2(down, across) / (Math.PI * 2) + 1
  return ring * 211 + Math.floor((turn + ring * 0.137) * count)
}

/** A tower far off, with a pointed cap, and somebody still awake in it. */
const tower = (
  cut: Cutter,
  [x, top, wide]: readonly [number, number, number],
  colors: readonly string[],
  isLit: boolean,
) => {
  slab(cut, [x - wide / 2, top, x + wide / 2, 17], {
    colors,
    light: 0.4,
    unlit: 0.8,
    cut: (px, py) => Math.floor(py / 74) * 7 + Math.floor(px / 88),
    lead: 5,
    inner: 2,
  })
  cut(
    cells(
      x - wide / 2 - 0.35,
      top,
      x - wide * 0.12,
      top - wide * 1.2,
      x,
      top - wide * 1.75,
      x + wide * 0.12,
      top - wide * 1.2,
      x + wide / 2 + 0.35,
      top,
    ),
    {
      colors: ["#4a3f7c", "#544888", "#40366e"],
      light: 0.46,
      unlit: 0.8,
      cut: (px, py) => Math.floor(py / 34) * 5 + Math.floor((px - at(x)) / 50),
      lead: 5,
      inner: 2,
    },
  )
  cut(ellipse(at(x), at(top + 1), 15, 21, 16), {
    colors: isLit ? ["#ffd27a", "#f8c264"] : ["#3d3a74"],
    light: isLit ? 0.8 : 0.4,
    unlit: 0.85,
    shines: isLit,
    cut: (px) => (px < at(x) ? 0 : 1),
    lead: 4.4,
  })
}

/** A weathercock that has turned its back on the weather: it is a hen. */
const hen = (cut: Cutter, x: number, y: number) => {
  beam(cut, [x, y, x, y + 2.6], 5, { colors: COPPER, light: 0.5 })
  beam(cut, [x - 0.8, y + 0.9, x + 0.8, y + 0.9], 4, { colors: COPPER })
  cut(
    cells(
      ...[
        [-0.9, -0.95],
        [-0.55, -0.35],
        [0, -0.5],
        [0.4, -0.75],
        [0.55, -1.15],
        [0.85, -1.05],
        [1.12, -0.8],
        [0.84, -0.74],
        [0.7, -0.2],
        [0.25, 0.12],
        [-0.45, 0.1],
        [-0.85, -0.3],
      ].flatMap(([a, b]) => [x + a, y + b]),
    ),
    {
      colors: COPPER,
      light: 0.58,
      unlit: 0.8,
      cut: fan(at(x + 0.1), at(y - 0.3), 7),
      lead: 4.6,
      inner: 2,
    },
  )
}

/** Rows of tiles, all along what is walked on. Each row comes out over the next. */
const tiles = (cut: Cutter, from: number, to: number, y: number, by = 0) => {
  for (const row of [0, 1]) {
    for (const x of range(from, to - 0.5, 1)) {
      const lift = (x - from) * by + row * 0.44
      cut(
        cells(
          x + 0.02,
          y + UNDER_LIP + lift,
          x + 1 - 0.02,
          y + UNDER_LIP + lift + by,
          x + 0.94,
          y + UNDER_LIP + lift + by + 0.38,
          x + 0.5,
          y + UNDER_LIP + lift + by / 2 + 0.52,
          x + 0.06,
          y + UNDER_LIP + lift + 0.38,
        ),
        {
          colors: ["#6a5aa6", "#7462b0", "#5e5098", "#6c6ab4"],
          light: 0.5 - row * 0.06 + scatter(Math.round(x * 3), row) * 0.06,
          unlit: 0.8,
          lead: 4,
        },
      )
    }
  }
}

/** The roof at night. There is a lot of castle under it, and nothing over it. */
export const starRoof: Character = {
  hues: {
    wall: ["#23265e", "#2a2d6a", "#1f2254", "#303474"],
    column: ["#3c3a78"],
    niche: ["#2c2e66"],
    deep: ["#15163c"],
  },
  stone: ["#403a68", "#484174", "#38325c", "#504880"],
  stoneCut: shards(86, 6),
  window: null,
  shine: { x: at(MOON.x), y: at(MOON.y) },
  sun: { x: at(-4), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  back(cut) {
    slab(cut, [0, 0, 32, 18], {
      colors: ["#2a3478", "#323c86", "#242c6a", "#3b3f90", "#2c4486"],
      light: byMoon,
      unlit: 0.86,
      cut: night,
      lead: 5,
      inner: 2.8,
    })
    // The moon has not quite been finished.
    cut(ellipse(at(MOON.x), at(MOON.y), at(2.15), at(2.15), 40), {
      colors: ["#f4e6b4", "#ffefc4", "#e8d8a4", "#fff6da"],
      light: 0.86,
      unlit: 0.9,
      shines: true,
      cut: shards(58, 4),
      lead: 6,
      inner: 2.4,
    })
    cut(ellipse(at(MOON.x + 1.15), at(MOON.y - 0.35), at(1.6), at(1.75), 32), {
      colors: ["#39448e", "#424c98"],
      light: 0.58,
      unlit: 0.88,
      cut: fan(at(MOON.x), at(MOON.y), 14),
      lead: 5,
    })
    for (const [x, top, wide, lit] of [
      [9.6, 11.4, 1.5, 0],
      [13.2, 9.6, 1.9, 1],
      [18.4, 11.8, 1.4, 0],
      [25.2, 8.6, 2.1, 0],
      [28.9, 10.8, 1.6, 1],
    ]) {
      tower(cut, [x, top, wide], FAR, lit > 0)
    }
    // A bridge from one to the next, for whoever can't sleep
    slab(cut, [13.8, 13, 25, 13.34], {
      colors: FAR,
      light: 0.44,
      cut: level(90),
    })
    for (const x of range(15, 24, 2.25))
      beam(cut, [x, 13.3, x, 17], 13, { colors: NEAR, light: 0.4 })
    hen(cut, 20.98, 10.3)
  },
  front(cut) {
    tiles(cut, 1, 3, 14)
    tiles(cut, 9, 11, 16)
    tiles(cut, 15, 16, 16)
    tiles(cut, 26, 31, 15)
    tiles(cut, 7, 9, 14, 0.5)
    tiles(cut, 9, 11, 15, 0.5)
    tiles(cut, 16, 18, 16, -0.5)
    tiles(cut, 18, 20, 15, -0.5)
    tiles(cut, 20, 22, 14)
    tiles(cut, 22, 24, 14, 0.5)
    tiles(cut, 24, 26, 15, 0.5)
    // Pots on the chimneys, from which it smokes
    for (const [x, y] of [
      [4.5, 11],
      [27.5, 12],
    ]) {
      slab(cut, [x - 1.5, y + UNDER_LIP, x + 1.5, y + 0.8], {
        colors: ["#a0607c", "#ac6c88", "#90546e"],
        light: 0.56,
        cut: (px) => Math.floor(px / 45),
        inner: 2,
      })
      slab(cut, [x - 1.3, y + 0.8, x + 1.3, 14 + (x > 20 ? 1 : 0)], {
        colors: ["#74486c", "#7e5276", "#684062"],
        light: 0.44,
        cut: (px, py) =>
          Math.floor(py / 30) * 9 +
          Math.floor((px + (Math.floor(py / 30) % 2) * 26) / 52),
        inner: 2,
      })
    }
  },
}
