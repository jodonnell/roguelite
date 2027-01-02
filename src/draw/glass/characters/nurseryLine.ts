import { fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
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

const WINDOW = { x: 32, y: 6.8 }
const PINE = ["#7c6450", "#886e58", "#705a48"]
const byWindow = glow(WINDOW.x, WINDOW.y, 14, 0.26, 0.58)
/** Paints that children like. Red was used up first. */
const TOYS = [
  ["#3f7a88", "#478694"],
  ["#8a6aa8", "#9676b4"],
  ["#b08844", "#bc9450"],
  ["#5a7a52", "#66865c"],
  ["#4a62a0", "#546cac"],
]

/** A block for building, with a picture on it that is a shape and nothing more. */
const block = (
  cut: Cutter,
  [x, y, size]: readonly [number, number, number],
  color: number,
) => {
  const colors = TOYS[color % TOYS.length]
  slab(cut, [x, y, x + size, y + size], {
    colors,
    light: 0.46,
    unlit: 0.68,
    lead: 6,
  })
  slab(cut, [x + 0.35, y + 0.35, x + size - 0.35, y + size - 0.35], {
    colors: ["#9a8a72", "#a4947c"],
    light: 0.44,
    unlit: 0.66,
    lead: 4,
  })
  const [px, py, r] = [x + size / 2, y + size / 2, size * 0.24]
  const paint = { colors, light: 0.56, unlit: 0.66, lead: 4 }
  if (color % 3 === 0) cut(ellipse(at(px), at(py), at(r)), paint)
  else if (color % 3 === 1) {
    cut(cells(px, py - r, px + r, py + r * 0.8, px - r, py + r * 0.8), paint)
  } else cut(cells(px, py - r, px + r, py, px, py + r, px - r, py), paint)
}

/** A round window, and a kite that got as far as this. */
const window = (cut: Cutter) => {
  const { x, y } = WINDOW
  cut(ellipse(at(x), at(y), at(5), at(5), 44), {
    colors: PINE,
    light: 0.52,
    unlit: 0.64,
    cut: fan(at(x), at(y), 24),
    lead: 7,
  })
  cut(ellipse(at(x), at(y), at(4.3), at(4.3), 44), {
    colors: ["#6a9ac0", "#78a8cc", "#5c8cb4", "#8ab8d6"],
    light: 0.84,
    unlit: 0.38,
    shines: true,
    cut: shards(104, 6),
    lead: 6,
  })
  const shines = { unlit: 0.4, shines: true, isSoft: true, lead: 5 }
  for (const [cx, cy, size] of [
    [x - 1.6, y + 1.9, 1],
    [x + 2, y + 0.4, 0.8],
  ]) {
    cut(
      [
        -1.6, 0.5, -1.5, -0.2, -0.7, -0.3, 0, -0.9, 0.8, -0.4, 1.6, -0.2, 1.6,
        0.5,
      ].map((value, i) => at((i % 2 ? cy : cx) + value * size)),
      { colors: ["#f4e8d8", "#fff4e4"], light: 0.95, ...shines },
    )
  }
  cut(
    cells(
      x - 0.6,
      y - 2.8,
      x + 0.5,
      y - 1.8,
      x - 0.2,
      y - 0.2,
      x - 1.5,
      y - 1.4,
    ),
    {
      colors: ["#e8a84c", "#8a6ab8"],
      light: 0.95,
      unlit: 0.4,
      shines: true,
      cut: fan(at(x - 0.4), at(y - 1.7), 4),
      lead: 5,
    },
  )
  beam(cut, [x, y - 4.2, x, y + 4.2], 5, { colors: PINE, light: 0.5 })
}

/** The bed that it all goes to. An arm hangs out, and is not to be woken. */
const bed = (cut: Cutter) => {
  slab(cut, [44, 9.4, 45, 15], { colors: PINE, light: 0.44, cut: level(70) })
  cut(
    cells(
      43.4,
      9.8,
      43.4,
      6.6,
      45,
      5.4,
      48,
      5.8,
      51,
      5,
      54,
      5.9,
      58,
      5.6,
      58,
      9.8,
    ),
    {
      colors: ["#4a62a0", "#8a6aa8", "#3f7a88", "#5a7a52"],
      light: 0.46,
      unlit: 0.64,
      isSoft: true,
      cut: (x, y) => Math.floor(x / 66) * 31 + Math.floor((y + x * 0.1) / 62),
      lead: 6,
      inner: 3,
    },
  )
  slab(cut, [43, 9.4, 58, 10.2], {
    colors: PINE,
    light: 0.5,
    cut: upright(130),
  })
  const skin = {
    colors: ["#c09078", "#ca9a82"],
    light: 0.5,
    unlit: 0.62,
    isSoft: true,
    lead: 5,
  }
  // Four fingers and a thumb, and then the arm that they are on
  for (const [from, to, foot] of [
    [51.3, 51.1, 12],
    [51.7, 51.65, 12.5],
    [52.15, 52.2, 12.6],
    [52.6, 52.75, 12.2],
    [52.9, 53.35, 11.4],
  ]) {
    beam(cut, [from, 10.6, to, foot], [13, 12, 9], { ...skin, isSoft: false })
  }
  cut(
    cells(
      51,
      6.8,
      52.8,
      6.6,
      52.9,
      8.6,
      52.7,
      9.6,
      53.1,
      10.6,
      52.8,
      11.2,
      51.4,
      11.3,
      51,
      10.6,
      51.4,
      9.6,
      51.1,
      8.4,
    ),
    { ...skin, cut: level(170) },
  )
  // The cuff of a nightshirt
  slab(cut, [50.8, 8.9, 53.1, 9.7], {
    colors: ["#b8b0c8", "#c2bad0"],
    light: 0.54,
    cut: upright(34),
  })
}

/** The top of the bridge, which has a hump for the train to go through under it. */
const bridgeAt = (x: number) =>
  Math.max(8, 10 - Math.max(0, Math.min(x - 20, 44 - x)) / 2)

/** The bridge is of blocks, two cells wide each. */
const bridge = (cut: Cutter) => {
  for (const [i, x] of range(18, 44, 2).entries()) {
    const [left, right] = [bridgeAt(x), bridgeAt(x + 2)]
    cut(
      cells(x, left + UNDER_LIP, x + 2, right + UNDER_LIP, x + 2, 11, x, 11),
      {
        colors: TOYS[(i * 2) % TOYS.length],
        light: 0.5,
        unlit: 0.86,
        cut: level(62),
        lead: 7,
        inner: 2.4,
      },
    )
  }
}

/** The Nine-Fifteen to Under the Bed: a nursery, and nobody has put anything away. */
export const nurseryLine: Character = {
  hues: {
    wall: ["#3c4a6a", "#445274", "#344060", "#4e5c80"],
    column: ["#5c6a8c", "#667496"],
    niche: ["#46547a", "#505e84"],
    deep: ["#222a44", "#28304c"],
  },
  stone: ["#483e50", "#504658", "#403646", "#5a5062"],
  window: null,
  windowsAt: [],
  shine: { x: at(WINDOW.x), y: at(WINDOW.y) },
  sun: { x: at(WINDOW.x), y: -320 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  boards: PINE,
  front: bridge,
  back(cut) {
    slab(cut, [0, 2, 64, 15], {
      colors: ["#3c4a6c", "#445478", "#354262"],
      light: byWindow,
      unlit: 0.62,
      cut: strips(0, 78),
      inner: 2.2,
    })
    // Paper boats all over the wall
    range(0, 2).forEach((row) =>
      range(3, 60, 6).forEach((from) => {
        const [x, y] = [from + (row % 2) * 3, 3.6 + row * 3.2]
        if (Math.hypot(x - WINDOW.x, y - WINDOW.y) < 6.4) return
        cut(
          cells(
            x - 0.7,
            y,
            x,
            y - 0.8,
            x + 0.7,
            y,
            x + 0.4,
            y + 0.4,
            x - 0.4,
            y + 0.4,
          ),
          { colors: ["#5c6e96", "#667aa2"], light: 0.44, unlit: 0.6, lead: 3 },
        )
      }),
    )
    slab(cut, [0, 11.6, 64, 15], {
      colors: PINE,
      light: 0.36,
      unlit: 0.62,
      cut: upright(100),
      inner: 2.6,
    })
    slab(cut, [0, 11.3, 64, 11.7], { colors: PINE, light: 0.46 })
    window(cut)
    bed(cut)
    // Towers of blocks, under all that one can stand on
    for (const [left, right, row, foot] of [
      [12, 18, 12, 15],
      [46, 52, 12, 15],
      [18, 21, 10, 15],
      [43, 46, 10, 15],
    ]) {
      const wide = right - left
      const size = foot - row > 4 ? 2.8 : 2.3
      for (let y = foot, n = 0; y - size > row + 0.3; y -= size, n += 1) {
        const x = left + (wide - size) / 2 + (n % 2 ? 0.25 : -0.2)
        block(cut, [x, y - size, size], left + n)
      }
      block(cut, [left + 0.2, row + 0.45, 1.5], left + 1)
      block(cut, [right - 1.7, row + 0.45, 1.5], left + 2)
    }
    for (const [left, right, row] of [[28, 36, 5]]) {
      for (const [from, way] of [
        [left + 0.4, 1],
        [right - 0.4, -1],
      ]) {
        cut(
          cells(from, row + 0.5, from + way * 1.1, row + 0.5, from, row + 1.6),
          { colors: PINE, light: 0.48, unlit: 0.7, lead: 5 },
        )
      }
    }
  },
}
