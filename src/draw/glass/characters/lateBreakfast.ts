import { bricks, fan, strips } from "../cuts"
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

const WOOD = ["#b8643c", "#c46e44", "#a85834"]
const LINEN = ["#d4ccf4", "#e0d8fc", "#c6bce8", "#ece4ff"]
const EGG = { x: 32, y: 8.2 }
const byEgg = glow(EGG.x, EGG.y, 18, 0.28, 0.6)

/** Sunrise, sunny side up. */
const window = (cut: Cutter) => {
  const { x, y } = EGG
  cut(arch(at(x), at(13.4), at(13.4), at(10.8)), {
    colors: WOOD,
    light: 0.54,
    cut: fan(at(x), at(9), 26),
    lead: 7,
  })
  cut(arch(at(x), at(12.9), at(12.4), at(9.9)), {
    colors: ["#f0a878", "#f6bc86", "#e8987c", "#fad09a", "#d88c90"],
    light: glow(x, y, 7, 0.6, 0.95),
    unlit: 0.4,
    shines: true,
    cut: fan(at(x), at(y + 1), 15, [at(3), at(5)]),
    lead: 6,
  })
  // The white has run a little.
  cut(
    cells(
      28.6,
      9.4,
      28.8,
      7.4,
      30.4,
      6,
      32.4,
      6.3,
      34.2,
      5.8,
      35.6,
      7.4,
      35.2,
      9.2,
      35.9,
      10.6,
      34.2,
      11.5,
      32,
      11,
      30,
      11.6,
    ),
    {
      colors: ["#fff4dc", "#fdeccc", "#fffaf0"],
      light: 0.95,
      unlit: 0.45,
      shines: true,
      isSoft: true,
      cut: fan(at(x), at(y + 0.4), 9, [at(1.8)]),
      lead: 6,
    },
  )
  cut(ellipse(at(x), at(y + 0.5), at(1.5)), {
    colors: ["#ffc23c", "#ffb42c", "#ffd05a"],
    light: 1,
    unlit: 0.5,
    shines: true,
    cut: fan(at(x), at(y + 0.5), 6, [at(0.6)]),
    lead: 5.6,
  })
  // The fields that it rises over
  cut(
    cells(
      25.8,
      12.9,
      25.8,
      11.4,
      29,
      11.9,
      32,
      11.6,
      35.4,
      12.1,
      38.2,
      11.3,
      38.2,
      12.9,
    ),
    {
      colors: ["#6cc43c", "#7cd048", "#5cb43c"],
      light: 0.8,
      unlit: 0.42,
      shines: true,
      cut: upright(110),
      lead: 5,
    },
  )
}

const sideboard = (cut: Cutter, left: number, right: number) => {
  slab(cut, [left, 13, right, 16], {
    colors: WOOD,
    light: 0.44,
    cut: upright(74),
  })
  slab(cut, [left - 0.15, 13, right + 0.15, 13.6], {
    colors: WOOD,
    light: 0.54,
    cut: upright(130),
  })
  const middle = (left + right) / 2
  for (const side of [-1, 1]) {
    slab(
      cut,
      [middle + side * 1.15 - 0.9, 14, middle + side * 1.15 + 0.9, 15.6],
      {
        colors: ["#7ccce8", "#8cd8f0"],
        light: 0.46,
        cut: strips(Math.PI / 4, 34),
        inner: 2,
      },
    )
    cut(ellipse(at(middle + side * 0.12), at(14.8), 6), {
      colors: ["#d8a848"],
      light: 0.6,
      lead: 2.6,
    })
  }
}

/** Breakfast for the Brave: a table for a giant, who has overslept. */
export const lateBreakfast: Character = {
  hues: {
    wall: ["#2878a8", "#3084b4", "#206c9c", "#3c90bc"],
    column: ["#4c98c0", "#58a4cc"],
    niche: ["#246494", "#2c70a0"],
    deep: ["#143c60", "#1a446c"],
  },
  stone: ["#5c3474", "#683e80", "#502c68", "#744a8c"],
  window: null,
  shine: { x: at(EGG.x), y: at(EGG.y) },
  sun: { x: at(EGG.x), y: -260 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 0, 64, 16], {
      colors: ["#2480b4", "#2c8cc0", "#1c74a4", "#3c98c8"],
      light: byEgg,
      unlit: 0.62,
      cut: (x, y) =>
        (Math.floor((x + y) / 84) + 90) * 200 + Math.floor((x - y) / 84) + 90,
      inner: 2.2,
    })
    // Panels that keep the porridge off the wall
    slab(cut, [0, 12.2, 64, 16], {
      colors: ["#a8447c", "#b44e88", "#9a3a70"],
      light: byEgg,
      unlit: 0.62,
      cut: upright(96),
      inner: 2.4,
    })
    slab(cut, [0, 11.9, 64, 12.25], {
      colors: WOOD,
      light: 0.42,
      cut: upright(170),
    })
    window(cut)
    // The best plates, in a row that nobody has dared to use
    for (const [x, y, size] of [
      [5.6, 9.4, 0.9],
      [8.6, 8.4, 1.1],
      [12, 8, 1.25],
      [15.8, 8.4, 1.1],
      [18.8, 9.4, 0.9],
      [45.2, 9.4, 0.9],
      [48.2, 8.4, 1.1],
      [52, 8, 1.25],
      [55.4, 8.4, 1.1],
      [58.4, 9.4, 0.9],
    ]) {
      cut(ellipse(at(x), at(y), at(size)), {
        colors: ["#fff0d4", "#ffe4c0", "#f8d8e8"],
        light: 0.5,
        cut: fan(at(x), at(y), 10, [at(size * 0.34), at(size * 0.66)]),
        inner: 2.2,
        lead: 5,
      })
    }
    sideboard(cut, 16, 21)
    sideboard(cut, 43, 48)
  },
  front(cut) {
    // The cloth hangs over the table, and has been sat on.
    slab(cut, [27, 14 + UNDER_LIP, 37, 16], {
      colors: LINEN,
      light: 0.5,
      unlit: 0.7,
      cut: strips(0, 62),
      lead: 5,
    })
    range(0, 9).forEach((i) => {
      cut(cells(27 + i, 16, 28 + i, 16, 27.5 + i, 16.75), {
        colors: LINEN,
        light: 0.5,
        unlit: 0.7,
        lead: 4,
      })
      cut(ellipse(at(27.5 + i), at(15.4), 10), {
        colors: ["#3c80f4", "#f8a83c"],
        light: 0.56,
        lead: 3,
      })
    })
    for (const [from, to] of [
      [25, 27],
      [37, 39],
    ]) {
      slab(cut, [from, 16 + UNDER_LIP, to, 16.7], {
        colors: WOOD,
        light: 0.4,
        cut: bricks(60, 20),
      })
    }
    beam(cut, [27, 14.7, 37, 14.7], 4, {
      colors: ["#3c80f4"],
      light: 0.54,
      lead: 2.6,
      cut: level(9),
    })
  },
}
