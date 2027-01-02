import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse } from "../shapes"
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

const GILT = ["#b08838", "#bc9442", "#a07a30"]
const WALNUT = ["#5e4238", "#6a4c40", "#523a34"]
const VELVET = ["#1f7a70", "#288678", "#196a66"]
const SUN = { x: 50, y: 8.4 }
const light = (x: number, y: number) =>
  Math.max(
    glow(SUN.x, SUN.y, 12, 0.24, 0.56)(x, y),
    glow(12, 8.4, 9, 0.24, 0.5)(x, y),
  )

/**
 * A tall window behind drapes that are only ever opened for visitors. The sun goes down
 * behind the garden, as it has to be in by then.
 */
const drapes = (cut: Cutter, x: number) => {
  const sky = { unlit: 0.4, shines: true, lead: 3, inner: 3 }
  const rays = fan(at(x), at(10.8), 26, [at(3.4), at(5.4)])
  cut(arch(at(x), at(13), at(6), at(9)), {
    ...sky,
    colors: ["#7a5a9c", "#8a629c", "#a8709a"],
    light: 0.6,
    cut: rays,
    lead: 6,
  })
  for (const [size, colors, light] of [
    [3.5, ["#d8848c", "#e09088"], 0.62],
    [2.5, ["#f0ac70", "#f4b87c"], 0.68],
    [1.5, ["#ffe0a0", "#ffd88c"], 0.86],
  ] as const) {
    cut(arch(at(x), at(12), at(size * 1.7), at(size + 1.2)), {
      ...sky,
      colors,
      light,
      cut: rays,
    })
  }
  // The same trees, seen from the other window
  const way = x < 32 ? 1 : -1
  const garden = { ...sky, isSoft: true, light: 0.44, lead: 5 }
  // Hills, two poplars, and a path up to the door
  cut(
    cells(
      x - 3,
      13,
      x - 3,
      11.2,
      x - 1,
      10.7,
      x + 1,
      11.3,
      x + 3,
      10.6,
      x + 3,
      12.6,
    ),
    {
      ...garden,
      colors: ["#4a4a80", "#545088"],
      cut: upright(96),
    },
  )
  for (const [far, high] of [
    [-1.5, 3.6],
    [-0.7, 2.6],
    [1.7, 3.1],
  ]) {
    cut(
      ellipse(at(x + way * far), at(12.4 - high / 2), at(0.36), at(high / 2)),
      {
        ...garden,
        colors: ["#2c4a5c", "#345464"],
      },
    )
  }
  cut(box(at(x - 3), at(12), at(6), at(1)), {
    ...garden,
    isSoft: false,
    colors: ["#35685c", "#3e7462"],
    cut: upright(70),
  })
  cut(cells(x - 0.2, 12, x + 0.3, 12, x + 1.2, 13, x - 0.9, 13), {
    ...garden,
    isSoft: false,
    colors: ["#d8a890"],
    light: 0.6,
  })
  for (const side of [-1, 1]) {
    const cloth = (...points: number[]) =>
      cells(...points.map((v, i) => (i % 2 ? v : x + side * v)))
    cut(cloth(0.3, 4.4, 3.7, 4.4, 4, 13.6, 2.6, 13.6, 2.5, 10.4, 2, 7.6), {
      colors: VELVET,
      light: 0.46,
      unlit: 0.5,
      shines: true,
      isSoft: true,
      cut: fan(at(x + side * 3.2), at(10), 22),
      lead: 5,
    })
    cut(ellipse(at(x + side * 3), at(10.4), 24, 14), {
      colors: GILT,
      light: 0.58,
      lead: 4,
    })
  }
  slab(cut, [x - 4.4, 3.7, x + 4.4, 4.2], {
    colors: GILT,
    light: 0.55,
    cut: upright(100),
  })
}

/** An ancestor of somebody. All of them look at the rug. */
const portrait = (
  cut: Cutter,
  x: number,
  y: number,
  size: number,
  i: number,
) => {
  cut(ellipse(at(x), at(y), at(size), at(size * 1.25)), {
    colors: GILT,
    light: 0.54,
    cut: fan(at(x), at(y), 12),
    lead: 5,
  })
  cut(ellipse(at(x), at(y), at(size * 0.76), at(size)), {
    colors: ["#35507c", "#3e5a84"],
    light: 0.44,
    shines: true,
    cut: shards(60, i),
    lead: 4,
  })
  const head = [["#e0b48c"], ["#b0c890"], ["#c8a8d0"]][i % 3]
  cut(
    cells(
      x - size * 0.5,
      y + size * 0.8,
      x - size * 0.3,
      y + size * 0.3,
      x + size * 0.3,
      y + size * 0.3,
      x + size * 0.5,
      y + size * 0.8,
    ),
    {
      colors: [["#6c5a8c"], ["#4c7a74"], ["#7a6a44"]][i % 3],
      light: 0.5,
      shines: true,
      lead: 3.6,
    },
  )
  cut(ellipse(at(x), at(y - size * 0.1), at(size * 0.36), at(size * 0.42)), {
    colors: head,
    light: 0.56,
    shines: true,
    lead: 3.6,
  })
  for (const side of [-1, 1]) {
    cut(
      ellipse(at(x + side * size * 0.14), at(y + size * 0.02), 3.4, 4.4, 10),
      { colors: ["#1c1626"], light: 0.3, lead: 1.4 },
    )
  }
}

/** The Good Room: everything in it is dusted, and nothing is to be touched. */
export const goodRoom: Character = {
  hues: {
    wall: ["#3e3a5a", "#464264", "#383452", "#504a6a"],
    column: ["#605a78", "#6a6480"],
    niche: ["#484468", "#524e72"],
    deep: ["#27233c", "#2d2944"],
  },
  stone: ["#3f3148", "#473850", "#372b42", "#513f54"],
  window: null,
  windowsAt: [],
  shine: { x: at(SUN.x), y: at(SUN.y) },
  sun: { x: at(60), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    // Wallpaper, and wood below it
    slab(cut, [0, 0, 64, 16], {
      colors: ["#6a3c68", "#744470", "#5e3660", "#7c4a72"],
      light,
      unlit: 0.62,
      cut: (x, y) =>
        Math.floor(x / 64) * 40 +
        Math.floor((y + (Math.floor(x / 64) % 2) * 60) / 120) +
        9,
      inner: 2,
    })
    slab(cut, [0, 13, 64, 16], {
      colors: WALNUT,
      light,
      unlit: 0.62,
      cut: upright(120),
      inner: 2.6,
    })
    slab(cut, [0, 12.7, 64, 13.1], {
      colors: GILT,
      light: 0.4,
      cut: upright(170),
    })
    drapes(cut, 12)
    drapes(cut, SUN.x)
    portrait(cut, 4.4, 9.6, 1.2, 0)
    portrait(cut, 36.6, 9.6, 1.5, 1)
    portrait(cut, 43, 8.6, 1.3, 2)
    portrait(cut, 57.4, 9.4, 1.1, 0)

    // A cabinet for the china, and a cloth over the top for whoever fell from above
    slab(cut, [27.2, 7, 32.8, 16], {
      colors: ["#2c2a40", "#322f48"],
      light: 0.36,
      cut: bricks(110, 90, 2),
    })
    for (const row of [7, 10, 13, 15.6])
      slab(cut, [27, row, 33, row + 0.4], {
        colors: WALNUT,
        light: 0.52,
        cut: upright(100),
      })
    for (const x of [27, 29.8, 32.6])
      slab(cut, [x, 7.4, x + 0.4, 16], {
        colors: WALNUT,
        light: 0.5,
        cut: level(120),
      })
    for (const [x, row] of [
      [28.5, 9.9],
      [31.4, 9.9],
      [28.5, 12.9],
      [31.4, 12.9],
    ]) {
      cut(
        cells(
          x - 0.8,
          row - 1.3,
          x + 0.8,
          row - 1.3,
          x + 0.5,
          row - 0.2,
          x + 0.2,
          row,
          x - 0.2,
          row,
          x - 0.5,
          row - 0.2,
        ),
        {
          colors: ["#7fb0d8", "#dce4e8", "#8abce0"],
          light: 0.56,
          unlit: 0.26,
          shines: true,
          cut: upright(26),
          lead: 4,
        },
      )
    }
    // The fire has never been lit: it would make ashes.
    slab(cut, [21.6, 10.4, 26.6, 16], {
      colors: ["#6a6478", "#746e80", "#5e586c"],
      light: 0.48,
      cut: bricks(100, 50, 6),
    })
    slab(cut, [21, 10, 27, 10.7], {
      colors: ["#7c7688", "#868092"],
      light: 0.54,
      cut: upright(140),
    })
    cut(arch(at(24.8), at(16), at(2.6), at(3.6)), {
      colors: ["#241c2c"],
      light: 0.3,
      cut: shards(60, 4),
      lead: 6,
    })
    // Chests of drawers
    for (const [left, right] of [
      [19, 24],
      [35, 40],
    ]) {
      slab(cut, [left, 13, right, 16], {
        colors: WALNUT,
        light: 0.52,
        cut: level(58),
      })
      slab(cut, [left - 0.1, 13, right + 0.1, 13.45], {
        colors: GILT,
        light: 0.5,
        cut: upright(110),
      })
      for (const y of [14.1, 15]) {
        for (const x of [left + 1.2, right - 1.2])
          cut(ellipse(at(x), at(y), 8), { colors: GILT, light: 0.6, lead: 2.8 })
      }
    }
    // A shelf on two cords, for the hats of visitors
    slab(cut, [28, 4, 32, 4.55], {
      colors: WALNUT,
      light: 0.54,
      cut: upright(90),
    })
    for (const x of [28.4, 31.6])
      beam(cut, [x, 0, x, 4.2], 5, { colors: GILT, lead: 3.4 })
  },
  front(cut) {
    // Steps to where the family sits
    slab(cut, [54, 14 + UNDER_LIP, 64, 14.8], {
      colors: WALNUT,
      light: 0.48,
      cut: upright(130),
    })
    for (const x of range(54.6, 63, 1.4)) {
      cut(cells(x, 15, x + 0.5, 15.5, x, 16, x - 0.5, 15.5), {
        colors: GILT,
        light: 0.46,
        lead: 3.4,
        cut: strips(0, 400),
      })
    }
  },
}
