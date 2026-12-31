import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, waking } from "./joinery"

const WOOD = { colors: ["#74564e", "#805f56", "#684a44"] }
const IRON = { colors: ["#7a7694"], light: 0.46 }
const PASTEL = [
  ["#8a78b8", "#9684c4"],
  ["#5a9698", "#66a2a4"],
  ["#b49a5c", "#c0a668"],
  ["#a8769c", "#b482a8"],
]

const crate = (
  cut: Cutter,
  [x, y, w, h]: readonly [number, number, number, number],
  i: number,
) => {
  cut(box(at(x), at(y), at(w), at(h)), {
    ...WOOD,
    light: 0.4,
    unlit: 0.64,
    cut: strips(0, 64),
    lead: 7,
  })
  for (const v of [0, h - 0.36])
    board(cut, [x, y + v, w, 0.36], { ...WOOD, light: 0.5 })
  beam(cut, [x + 0.3, y + h - 0.4, x + w - 0.3, y + 0.4], 0.26, {
    ...WOOD,
    light: 0.46,
  })
  // Stamped with a bell, as is all that is for the wedding
  cut(
    cells([
      x + w / 2 - 0.42,
      y + h / 2 + 0.36,
      x + w / 2 - 0.26,
      y + h / 2 - 0.3,
      x + w / 2,
      y + h / 2 - 0.5,
      x + w / 2 + 0.26,
      y + h / 2 - 0.3,
      x + w / 2 + 0.42,
      y + h / 2 + 0.36,
    ]),
    {
      colors: PASTEL[i % 4],
      light: 0.52,
      unlit: 0.62,
      lead: 5,
    },
  )
}

const keg = (cut: Cutter, x: number, i: number) => {
  cut(
    cells([
      x + 0.12,
      13,
      x + 1.55,
      13,
      x + 1.7,
      14.5,
      x + 1.55,
      16,
      x + 0.12,
      16,
      x - 0.03,
      14.5,
    ]),
    {
      ...WOOD,
      light: 0.46,
      cut: strips(Math.PI / 2, 23),
      lead: 6.5,
    },
  )
  for (const y of [13.5, 15.2]) board(cut, [x, y, 1.66, 0.22], IRON)
  cut(ellipse(at(x + 0.84), at(14.5), 17, 17, 14), {
    colors: PASTEL[i % 4],
    light: 0.54,
    lead: 5,
  })
}

/** Rockets of all sizes, that lean on the wall and wait. */
const rockets = (
  cut: Cutter,
  x: number,
  foot: number,
  high: number,
  i: number,
) => {
  const lean = ((i * 3) % 5) * 0.09 - 0.14
  const top = foot - high
  const X = (y: number) => x + ((foot - y) / high) * lean * high
  beam(cut, [x, foot, X(top + 1), top + 1], 0.12, WOOD)
  cut(
    cells([
      X(foot - high * 0.36) - 0.32,
      foot - high * 0.36,
      X(foot - high * 0.36) + 0.32,
      foot - high * 0.36,
      X(top + 0.8) + 0.32,
      top + 0.8,
      X(top + 0.8) - 0.32,
      top + 0.8,
    ]),
    {
      colors: PASTEL[i % 4],
      light: 0.44,
      unlit: 0.62,
      cut: strips(0.5, 27),
      lead: 5.5,
      inner: 2.4,
    },
  )
  cut(
    cells([
      X(top + 0.8) - 0.44,
      top + 0.84,
      X(top),
      top,
      X(top + 0.8) + 0.44,
      top + 0.84,
    ]),
    {
      colors: PASTEL[(i + 2) % 4],
      light: 0.5,
      unlit: 0.62,
      cut: (u) => (u < at(X(top)) ? 0 : 1),
      lead: 5.5,
    },
  )
}

/** Paper garlands from beam to beam. The date on them is long past. */
const garland = (
  cut: Cutter,
  [x1, y1]: readonly [number, number],
  [x2, y2]: readonly [number, number],
  sag: number,
) => {
  const count = Math.round((x2 - x1) / 1.1)
  const spot = (part: number) => ({
    x: x1 + (x2 - x1) * part,
    y: y1 + (y2 - y1) * part + sag * 4 * part * (1 - part),
  })
  for (let i = 0; i < count; i += 1) {
    const [a, b] = [spot(i / count), spot((i + 1) / count)]
    cut(
      cells([
        a.x + 0.06,
        a.y,
        b.x - 0.06,
        b.y,
        (a.x + b.x) / 2,
        (a.y + b.y) / 2 + 0.95,
      ]),
      {
        colors: PASTEL[i % 4],
        light: 0.48,
        unlit: 0.62,
        cut: (u) => (u < at((a.x + b.x) / 2) ? 0 : 1),
        lead: 4.5,
        inner: 2,
      },
    )
    beam(cut, [a.x, a.y, b.x, b.y], 0.07, { colors: ["#c8bc98"], light: 0.5 })
  }
}

const window = (
  cut: Cutter,
  x: number,
  foot: number,
  high: number,
  wide: number,
) => {
  cut(arch(at(x), at(foot), at(wide + 0.8), at(high + 0.4)), {
    ...WOOD,
    light: 0.42,
    cut: fan(at(x), at(foot - high + wide / 2), 20),
    lead: 7,
  })
  cut(arch(at(x), at(foot - 0.3), at(wide), at(high - 0.3)), {
    colors: ["#5a6cac", "#6678b8", "#4e609e", "#7888c4"],
    light: (_, y) => 0.6 + (y / at(foot)) * 0.16,
    unlit: 0.42,
    shines: true,
    cut: shards(72, Math.round(x)),
    lead: 5.5,
    inner: 3.2,
  })
  for (const u of [-wide / 4, wide / 4]) {
    beam(cut, [x + u, foot - high + 0.6, x + u, foot - 0.3], 0.12, WOOD)
  }
}

/** The two on the cake. She faces the other way. */
const cake = (cut: Cutter) => {
  const x = 52.4
  for (const [i, [wide, y, high]] of (
    [
      [5, 14.6, 1.4],
      [3.8, 13.3, 1.3],
      [2.5, 12.1, 1.2],
    ] as const
  ).entries()) {
    cut(box(at(x - wide / 2), at(y), at(wide), at(high)), {
      colors: ["#a8a0b8", "#b2aac2"],
      light: 0.46,
      unlit: 0.64,
      cut: strips(0, 58),
      lead: 6.5,
    })
    for (let k = 0; k < Math.round(wide / 0.62); k += 1) {
      const u = x - wide / 2 + 0.31 + k * 0.62
      cut(
        cells([
          u - 0.31,
          y - 0.04,
          u + 0.31,
          y - 0.04,
          u + 0.24,
          y + 0.32,
          u,
          y + 0.48,
          u - 0.24,
          y + 0.32,
        ]),
        {
          colors: PASTEL[i],
          light: 0.5,
          unlit: 0.62,
          lead: 4,
        },
      )
    }
  }
  cut(cells([x - 0.75, 12, x - 0.62, 11, x - 0.2, 11, x - 0.1, 12]), {
    colors: ["#4a4a74"],
    light: 0.44,
    lead: 5,
  })
  cut(ellipse(at(x - 0.41), at(10.74), 15, 16, 12), {
    colors: ["#c89a78"],
    light: 0.5,
    lead: 4.5,
  })
  cut(cells([x + 0.14, 12, x + 0.34, 11, x + 0.66, 11, x + 1, 12]), {
    colors: ["#c8c0d0"],
    light: 0.52,
    lead: 5,
  })
  cut(ellipse(at(x + 0.52), at(10.74), 15, 16, 12), {
    colors: ["#9a6a50"],
    light: 0.48,
    lead: 4.5,
  })
}

const lofts = (cut: Cutter) => {
  for (const [from, to, y] of [
    [33, 42, 5],
    [47, 58, 4],
  ]) {
    for (const x of [from + 0.7, to - 0.7]) {
      beam(cut, [x, 0.6, x, y + 0.2], 0.12, IRON)
    }
    for (let x = from + 0.5; x < to - 0.2; x += 1.7) {
      board(cut, [x, y + 0.34, 0.5, 0.5], { ...WOOD, light: 0.42 })
    }
    board(cut, [from, y, to - from, 0.44], { ...WOOD, light: 0.55 })
  }
  // The groom's tailcoat hangs there, and has for years
  beam(cut, [54, 4.7, 54, 5.4], 0.09, IRON)
  cut(
    cells([
      53, 5.7, 54, 5.35, 55, 5.7, 55.1, 7.3, 54.7, 9, 54.1, 7.7, 53.5, 9, 52.9,
      7.3,
    ]),
    {
      colors: ["#46466e", "#50507a"],
      light: 0.42,
      unlit: 0.62,
      cut: strips(Math.PI / 2, 38),
      lead: 6,
    },
  )
}

const stacks = (cut: Cutter) => {
  for (let i = 0; i < 3; i += 1) keg(cut, 11 + i * 1.68, i)
  crate(cut, [37, 13, 4, 3], 0)
  crate(cut, [55, 13, 5, 3], 1)
  crate(cut, [58, 10, 5, 3], 2)
  crate(cut, [60, 13, 3, 3], 3)
  crate(cut, [58, 7, 5, 3], 0)
  // The stand for the rocket, with the soot of those before it
  cut(cells([42.6, 16, 43.1, 15.3, 45.9, 15.3, 46.4, 16]), {
    ...IRON,
    cut: strips(0, 48),
    lead: 6.5,
  })
}

export const wickWalk: Character = {
  hues: {
    wall: ["#3a3460", "#403a68", "#342e58"],
    column: ["#645a80"],
    niche: ["#4a4476"],
    deep: ["#201c3e"],
  },
  stone: ["#5a4a58", "#645262", "#4e404e", "#6c5a6a"],
  stoneCut: bricks(120, 60, 5),
  window: null,
  shine: { x: at(27), y: at(9) },
  sun: { x: at(27), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back: waking((cut) => {
    cut(box(0, 0, at(64), at(18)), {
      colors: ["#3c3664", "#423c6c", "#35305a", "#4a4476"],
      light: (_, y) => 0.42 - (y / at(18)) * 0.08,
      unlit: 0.62,
      cut: bricks(140, 72, 4),
      inner: 2.8,
    })
    window(cut, 20.5, 11.6, 4.6, 3.2)
    window(cut, 29.6, 11.6, 7, 4)
    garland(cut, [17, 5.2], [32, 1.6], 1.5)
    garland(cut, [42, 5.4], [47, 4.4], 1)
    for (const [i, [x, high]] of (
      [
        [17.6, 4],
        [18.9, 5],
        [24, 4.4],
        [25.2, 5.6],
        [26.4, 4.2],
        [33.6, 5],
        [34.8, 6.2],
        [36, 4.8],
      ] as const
    ).entries()) {
      rockets(cut, x, 16, high, i)
    }
    cake(cut)
    lofts(cut)
    stacks(cut)
  }),
}
