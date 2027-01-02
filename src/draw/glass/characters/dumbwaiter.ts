import { fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, range, slab, upright } from "./tools"

const PINE = ["#8a5c44", "#98684c", "#7c523e"]
const CANE = ["#b88a58", "#c69664", "#a87c4e"]
const SUN = { x: 18.4, y: 8.4 }

/** The evening sun, in the largest window of the house. One comes up into the light. */
const window = (cut: Cutter) => {
  const [x, y] = [at(SUN.x), at(SUN.y)]
  cut(ellipse(x, y, at(6.1), at(6.1), 52), {
    colors: PINE,
    light: 0.5,
    cut: fan(x, y, 20),
    lead: 8,
  })
  const low = y + at(1.9)
  const sky = { unlit: 0.3, shines: true, lead: 4, inner: 2.6 }
  for (const [size, down, colors, light] of [
    [5.5, y, ["#c8607c", "#d06c80"], 0.6],
    [4, y + at(1.1), ["#e88468", "#ee9070"], 0.7],
    [2.9, y + at(1.7), ["#f4b070", "#f8bc7c"], 0.8],
    [1.6, low, ["#ffe2a4"], 0.98],
  ] as const) {
    cut(ellipse(x, down, at(size), at(size), 48), {
      ...sky,
      colors,
      light,
      cut: size < 2 ? undefined : fan(x, low, 18),
    })
  }
  // Two bars that cross, aslant as all is up here
  for (const way of [-1, 1])
    beam(
      cut,
      [SUN.x - way * 3.9, SUN.y - 3.9, SUN.x + way * 3.9, SUN.y + 3.9],
      7,
      { colors: PINE, light: 0.4 },
    )
}

/** A hamper, with a sheet that hangs out of it. */
const hamper = (cut: Cutter, x: number, foot: number, wide: number) => {
  const half = wide / 2
  cut(ellipse(at(x), at(foot - 2), at(half * 0.8), at(0.8)), {
    colors: ["#e4c8a8", "#d8b89c"],
    light: 0.5,
    cut: strips(0.5, 40),
  })
  cut(
    cells(
      x - half,
      foot - 2,
      x + half,
      foot - 2,
      x + half * 0.8,
      foot,
      x - half * 0.8,
      foot,
    ),
    {
      colors: CANE,
      light: 0.44,
      cut: (px, py) =>
        Math.floor(py / 30) * 50 +
        Math.floor((px + (Math.floor(py / 30) % 2) * 30) / 60),
      lead: 6,
    },
  )
}

/**
 * Where one comes up from below: a window full of evening, curtains that nobody has shut,
 * and the cupboard on ropes that it is named for.
 */
export const dumbwaiter: Character = {
  window: null,
  windowsAt: [],
  shine: { x: at(SUN.x), y: at(SUN.y) },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    window(cut)
    for (const side of [-1, 1]) {
      const x = (far: number) => SUN.x + side * far
      cut(
        cells(
          x(3),
          1.1,
          x(8.6),
          1.1,
          x(9.2),
          14.9,
          x(7.2),
          14.9,
          x(7.4),
          9.6,
          x(6),
          5.4,
        ),
        {
          colors: ["#2f6c72", "#387a7e", "#286068"],
          light: 0.44,
          unlit: 0.5,
          isSoft: true,
          cut: fan(at(x(8.4)), at(9.6), 20),
          lead: 6,
        },
      )
      cut(ellipse(at(x(8.1)), at(9.6), 46, 15), {
        colors: CANE,
        light: 0.6,
        lead: 4,
      })
    }
    // What came up has its door open.
    for (const x of [11.8, 15.2])
      beam(cut, [x, 1, x, 11], 4, { colors: CANE, lead: 3 })
    slab(cut, [11.2, 10.9, 15.8, 15.9], {
      colors: PINE,
      light: 0.5,
      cut: upright(70),
      lead: 7,
    })
    slab(cut, [11.8, 11.6, 15.2, 15.4], { colors: ["#4a2c38"], light: 0.34 })
    hamper(cut, 3, 16, 3.2)
    hamper(cut, 6.2, 16, 2.6)
    // Both beams hang from the roof, by what it was once raised with.
    for (const [left, right, row, foot] of [
      [14, 25, 7, 1],
      [18, 26, 4, 1],
    ])
      for (const x of range(left + 0.5, right - 0.5, right - left - 1))
        beam(cut, [x, row + 0.3, x, foot], 5, { colors: CANE, light: 0.4 })
  },
}
