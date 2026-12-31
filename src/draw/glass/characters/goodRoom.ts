import { bricks, fan, shards, strips } from "../cuts"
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

const GILT = ["#b08838", "#bc9442", "#a07a30"]
const WALNUT = ["#5e4238", "#6a4c40", "#523a34"]
const VELVET = ["#2f6a62", "#377468", "#295e5a"]
const SUN = { x: 50, y: 8.4 }
const light = (x: number, y: number) =>
  Math.max(
    glow(SUN.x, SUN.y, 12, 0.24, 0.56)(x, y),
    glow(12, 8.4, 9, 0.24, 0.5)(x, y),
  )

/** A tall window behind drapes that are only ever opened for visitors. */
const drapes = (cut: Cutter, x: number) => {
  cut(arch(at(x), at(13), at(6), at(9)), {
    colors: ["#e8c890", "#f2d8a4", "#d8b890", "#f8e4b8"],
    light: glow(x, 8, 5, 0.62, 0.95),
    unlit: 0.4,
    shines: true,
    cut: (px, py) => Math.floor(px / 88) + Math.floor(py / 104) * 60 + 100,
    lead: 6,
  })
  for (const side of [-1, 1]) {
    const cloth = (...points: number[]) =>
      cells(...points.map((v, i) => (i % 2 ? v : x + side * v)))
    cut(cloth(0.3, 4, 3.8, 4, 4, 13.6, 2.6, 13.6, 2.5, 10.4, 2, 7.6), {
      colors: VELVET,
      light: 0.5,
      unlit: 0.62,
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
    colors: ["#3a4658", "#424e60"],
    light: 0.44,
    cut: shards(60, i),
    lead: 4,
  })
  const head = [["#a88a70"], ["#8a9a7c"], ["#9a86a4"]][i % 3]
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
      light: 0.48,
      lead: 3.6,
    },
  )
  cut(ellipse(at(x), at(y - size * 0.1), at(size * 0.36), at(size * 0.42)), {
    colors: head,
    light: 0.52,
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
  shine: { x: at(SUN.x), y: at(SUN.y) },
  sun: { x: at(60), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    // Wallpaper, and wood below it
    slab(cut, [0, 0, 64, 16], {
      colors: ["#4a4470", "#544c7a", "#433e66", "#5c5480"],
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
          colors: ["#7f98b8", "#8aa4c0"],
          light: 0.5,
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
