import { bricks, fan, shards } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const OAK = ["#6a5648", "#74604e", "#5e4e46", "#7e6852"]
const HEMP = ["#8a744e", "#7c6846"]
const SLATE = ["#4c5a6e", "#566478", "#435064"]
const DUSK = { x: 16, y: 3 }
const byDusk = glow(DUSK.x, DUSK.y, 14, 0.26, 0.54)

/** Slats that let the sound out, and the evening in. */
const louvers = (cut: Cutter, side: -1 | 1) => {
  const x = (far: number) => 16 + side * far
  cut(
    cells(
      x(8),
      1,
      x(8),
      4,
      x(11),
      5,
      x(13),
      8,
      x(15),
      11,
      x(15),
      16,
      x(9),
      16,
      x(6),
      5,
    ),
    {
      colors: ["#c07a5a", "#a86a78", "#7a6a9c", "#d08c5c"],
      light: 0.55,
      unlit: 0.56,
      shines: true,
      cut: level(46),
      lead: 5,
    },
  )
  for (const row of range(4.6, 15.4, 1.35)) {
    beam(cut, [x(5.4), row - 0.35, x(15), row + 0.65], 13, {
      colors: SLATE,
      light: 0.4,
      cut: upright(130),
      lead: 5,
    })
  }
  beam(cut, [x(9.2), 4.4, x(9.2), 16], 13, { colors: OAK, cut: level(120) })
}

/** The bells that hung here before those two lie at the bottom, long cracked. */
const oldBell = (
  cut: Cutter,
  x: number,
  y: number,
  big: number,
  lean: number,
) => {
  const turn = (u: number, v: number) => [
    x + (u * Math.cos(lean) - v * Math.sin(lean)) * big,
    y + (u * Math.sin(lean) + v * Math.cos(lean)) * big,
  ]
  const outline = [
    [-1.5, 0],
    [-1.2, -0.5],
    [-0.95, -1.6],
    [-0.5, -2.3],
    [0.5, -2.3],
    [0.95, -1.6],
    [1.2, -0.5],
    [1.5, 0],
  ].flatMap(([u, v]) => turn(u, v))
  cut(cells(...outline), {
    colors: ["#5a7a74", "#64847a", "#50706e", "#6e8c7c"],
    light: 0.42,
    unlit: 0.64,
    cut: fan(...(turn(0, -4).map(at) as [number, number]), 60, [
      at(big * 2.4),
      at(big * 3.5),
    ]),
    lead: 6,
  })
  const crack = [
    [0.3, 0],
    [0.05, -0.5],
    [0.35, -0.9],
    [0.1, -1.4],
  ].flatMap(([u, v]) => turn(u, v))
  beam(cut, crack, [5, 4, 3, 2], { colors: ["#1c2436"], light: 0.2, lead: 2 })
}

/** Beams of oak, pinned together, for whoever has to grease the wheel. */
const scaffold = (cut: Cutter) => {
  for (const x of [1.4, 4.6, 7.6]) {
    beam(cut, [x, 16, x, 34], 10, { colors: OAK, light: 0.42, cut: level(170) })
  }
  range(16, 31, 3).forEach((row, i) => {
    const [from, to] = i % 2 ? [7.6, 1.4] : [1.4, 7.6]
    beam(cut, [from, row + 0.4, to, row + 2.9], 6, {
      colors: OAK,
      light: 0.36,
      lead: 4,
    })
  })
  beam(cut, [10.5, 31, 10.5, 34], 10, { colors: OAK, light: 0.42 })
  for (const row of [19, 25]) {
    beam(cut, [8.7, row + 0.5, 7.6, row + 1.7], 7, { colors: OAK, light: 0.44 })
  }
  for (const [row, left, right] of [
    [16, 1, 7],
    [19, 7, 9],
    [25, 7, 9],
    [28, 1, 4],
    [31, 3, 11],
  ])
    slab(cut, [left, row + 0.2, right, row + 0.52], {
      colors: OAK,
      light: 0.5,
      cut: upright(75),
    })
}

export const bellRopes: Character = {
  hues: {
    wall: ["#28405a", "#2e4862", "#233a56", "#344c60"],
    column: ["#4c6a80", "#567488"],
    niche: ["#3a5872", "#44627a"],
    deep: ["#1c2e44", "#22344a"],
  },
  stone: ["#30384e", "#384058", "#2a3248", "#3e4458"],
  window: null,
  shine: { x: at(DUSK.x), y: at(DUSK.y) },
  sun: { x: at(27), y: -460 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [1, 0, 31, 17], {
      colors: ["#34506c", "#3c5874", "#2e4866", "#465e74"],
      light: byDusk,
      unlit: 0.62,
      cut: bricks(150, 74, 3),
      inner: 2.4,
    })
    // The pit gets darker the deeper it is, and rings go round in it.
    slab(cut, [1, 16, 31, 34], {
      colors: ["#28425e", "#2e4a66", "#233a58", "#325068"],
      light: (_, y) => 0.44 - 0.012 * (y / 60 - 16),
      unlit: 0.62,
      cut: fan(at(16), at(17), 22, [
        at(1),
        at(4),
        at(7),
        at(10),
        at(13),
        at(16),
      ]),
      inner: 2.4,
    })
    louvers(cut, -1)
    louvers(cut, 1)
    oldBell(cut, 24.6, 34.3, 1.7, 0.32)
    oldBell(cut, 11.4, 34.2, 1.05, -0.2)
    oldBell(cut, 28.6, 34.4, 0.9, -0.5)
    scaffold(cut)
    // A plank for whoever greases the clappers, on ropes from the great beam
    for (const x of [12.4, 19.6]) {
      beam(cut, [x, 5, x, 22.3], 4, { colors: HEMP, light: 0.42, lead: 3 })
    }
    slab(cut, [12, 22.2, 20, 22.56], {
      colors: OAK,
      light: 0.52,
      cut: upright(82),
    })
    // The great beam that all of it hangs from, and the irons of the block
    slab(cut, [7.6, 4.2, 24.4, 5], {
      colors: OAK,
      light: 0.5,
      cut: upright(190),
      lead: 6,
    })
    for (const x of [14.3, 17.7]) {
      beam(cut, [x, 5, x, 16.4], 5, { colors: SLATE, light: 0.5, lead: 4 })
    }
    slab(cut, [13.8, 16.2, 18.2, 16.9], {
      colors: OAK,
      light: 0.52,
      cut: upright(66),
    })
    // Brackets of the ledges in the louvers
    for (const side of [-1, 1]) {
      const x = (far: number) => 16 + side * far
      for (const [row, near, far] of [
        [7, 6, 11],
        [10, 7, 13],
        [13, 12, 15],
      ]) {
        slab(
          cut,
          [
            Math.min(x(near), x(far)),
            row + 0.2,
            Math.max(x(near), x(far)),
            row + 0.55,
          ],
          {
            colors: OAK,
            light: 0.5,
            cut: upright(80),
          },
        )
        beam(cut, [x(near + 1), row + 0.5, x(far), row + 1.7], 7, {
          colors: OAK,
        })
      }
    }
    // Water stands in the lowest corner.
    cut(ellipse(at(17.5), at(33.96), at(5), 13), {
      colors: ["#7ea6b8", "#8cb2c0"],
      light: 0.5,
      cut: shards(60, 4),
      lead: 3.6,
    })
    // A jackdaw's nest hangs here, by two cords.
    for (const side of [-0.7, 0.7]) {
      beam(cut, [22.5 + side * 0.4, 7.3, 22.5 + side, 9.5], 4, {
        colors: ["#8a7a6c", "#9a8a78"],
        light: 0.5,
      })
    }
  },
}
