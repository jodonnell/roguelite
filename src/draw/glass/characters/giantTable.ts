import { bricks, fan, shards, strips } from "../cuts"
import { box, ellipse, lancet } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { ledge } from "./holding"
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

const WALNUT = ["#6a4238", "#74493c", "#5e3a36", "#7e5240"]
const CLOTH = ["#8a86b8", "#9a94c4", "#7c7cb0", "#a49ccc"]
const CREAM = ["#e0c8a8", "#d4b898", "#ead6b8"]
const SPONGE = ["#a87a4c", "#b48654", "#9c6e46"]
const SILVER = ["#8a9ab8", "#98a8c4", "#7c8cac"]
const CANDLES = { x: 24, y: 8 }
const byCandle = glow(CANDLES.x, CANDLES.y, 16, 0.24, 0.5)

/** A chair for a giant: its back, its seat, and its rungs. */
const farChair = (cut: Cutter) => {
  // The other one, at the far side. Nobody ever sat on it.
  const dim = { colors: ["#4a3048", "#54364c"], light: 0.34 }
  beam(cut, [57, 34, 57, 19], 24, { ...dim, cut: level(120) })
  beam(cut, [61.6, 34, 61.6, 19], 20, { ...dim, cut: level(120) })
  slab(cut, [54.4, 24.4, 62.6, 25.4], { ...dim, cut: upright(90) })
  beam(cut, [57, 30, 61.6, 30], 11, dim)
}

/** Two candles: his has burnt low, and the other was never lit. */
const candlestick = (cut: Cutter) => {
  const { x, y } = CANDLES
  const stem = x + 2.6
  beam(cut, [stem, 16, stem, y + 3], [18, 9, 14], {
    colors: SILVER,
    light: 0.54,
  })
  cut(
    cells(stem - 1.7, 16, stem - 0.4, 15.1, stem + 0.4, 15.1, stem + 1.7, 16),
    { colors: SILVER, light: 0.52, lead: 5 },
  )
  for (const side of [-1, 1]) {
    const at = stem + side * 2.6
    const isLit = side < 0
    beam(
      cut,
      [stem, y + 4.4, stem + side * 1.8, y + 4, at, y + 2.6],
      [12, 10, 9],
      {
        colors: SILVER,
        light: 0.5,
        lead: 5,
      },
    )
    const top = isLit ? y : y - 3.4
    slab(cut, [at - 0.52, top, at + 0.52, y + 2.4], {
      colors: CREAM,
      light: isLit ? 0.6 : 0.44,
      cut: level(110),
    })
    slab(cut, [at - 0.95, y + 2.3, at + 0.95, y + 2.75], {
      colors: SILVER,
      light: 0.54,
      cut: upright(38),
    })
    if (!isLit) {
      beam(cut, [at, top, at + 0.1, top - 0.5], 3, {
        colors: ["#4a4058"],
        light: 0.4,
      })
      continue
    }
    // Wax has run down it for as many nights as there were
    cut(
      cells(
        at - 0.66,
        y,
        at - 0.1,
        y - 0.12,
        at + 0.3,
        y + 0.1,
        at - 0.2,
        y + 0.5,
        at - 0.34,
        y + 1.7,
        at - 0.66,
        y + 1.2,
      ),
      { colors: CREAM, light: 0.66, isSoft: true, lead: 4 },
    )
    for (const [part, colors, light] of [
      [1, ["#f0a03c", "#ffb84a"], 0.78],
      [0.5, ["#ffe09a"], 1],
    ] as const) {
      cut(
        cells(
          at - 0.5 * part,
          y - 0.5,
          at + 0.1 * part,
          y - 0.1 - 2.1 * part,
          at + 0.5 * part,
          y - 0.5,
          at,
          y - 0.1,
        ),
        { colors, light, unlit: 0.6, shines: true, isSoft: true, lead: 4 },
      )
    }
  }
}

/** What he drinks, and as much again for his guest. */
const goblet = (cut: Cutter, x: number) => {
  beam(cut, [x, 15.8, x, 12.6], [7, 7], { colors: SILVER, light: 0.48 })
  slab(cut, [x - 1.1, 15.72, x + 1.1, 16], { colors: SILVER, light: 0.5 })
  cut(cells(x - 1.5, 9, x + 1.5, 9, x + 1.1, 12, x, 12.9, x - 1.1, 12), {
    colors: ["#5a6a94", "#66769e"],
    light: 0.46,
    cut: upright(46),
    lead: 5,
  })
  cut(
    cells(x - 1.36, 10.2, x + 1.36, 10.2, x + 1, 11.9, x, 12.7, x - 1, 11.9),
    {
      colors: ["#8a4a94", "#98569c"],
      light: 0.56,
      unlit: 0.6,
      shines: true,
      cut: shards(56, x),
      lead: 4,
    },
  )
}

/** The cloth hangs down all along the table, and further at its corners. */
const cloth = (cut: Cutter) => {
  for (const x of range(13, 49, 2)) {
    const long = 19.6 + (x % 4 === 1 ? 0.5 : 0)
    cut(cells(x, 17.6, x + 2, 17.6, x + 2, long, x + 1, long + 0.7, x, long), {
      colors: CLOTH,
      light: byCandle,
      unlit: 0.62,
      cut: upright(42),
      lead: 5,
    })
  }
}

/** The napkins: one is caught under a plate, and hangs down to the floor. */
const napkins = (cut: Cutter) => {
  range(16, 31, 3).forEach((row, i) => {
    const out = i % 2 ? 3.9 : 2.9
    const next = i % 2 ? 2.9 : 3.9
    cut(
      cells(
        50.6,
        row,
        51 + out,
        row + 0.1,
        51 + next,
        row + 3.1,
        50.8,
        row + 3,
      ),
      {
        colors: i % 2 ? CLOTH : ["#6e6ea4", "#7a78ac"],
        light: 0.42,
        unlit: 0.62,
        cut: strips(0.4, 50),
        lead: 5,
      },
    )
  })
  cut(cells(13.2, 16.6, 13.2, 20.6, 11.4, 21.4, 9.9, 19.1, 12.4, 18.4), {
    colors: CLOTH,
    light: 0.42,
    unlit: 0.62,
    cut: strips(0.4, 50),
    lead: 5,
  })
}

/**
 * A house in the wainscot, where it is supper too. Its windows are all the light that
 * there is under the table.
 */
const mouseHouse = (cut: Cutter, x: number, floor: number) => {
  cut(lancet(at(x), at(floor), at(3.2), at(3.9)), {
    colors: WALNUT,
    light: 0.46,
    cut: fan(at(x), at(floor - 1), 9),
    lead: 6,
  })
  cut(lancet(at(x), at(floor), at(2.2), at(3.2)), {
    colors: ["#f0a848", "#ffc468", "#e89a40"],
    light: 0.7,
    unlit: 0.5,
    shines: true,
    cut: fan(at(x), at(floor), 6, [at(1.5)]),
    lead: 5,
  })
  // Somebody has left the ladder out, and a thimble for the ashes
  for (const side of [-0.42, 0.42]) {
    beam(cut, [x + side, floor, x + side, floor - 1.7], 4, { colors: WALNUT })
  }
  for (const up of [0.4, 0.9, 1.4]) {
    beam(cut, [x - 0.42, floor - up, x + 0.42, floor - up], 3, {
      colors: WALNUT,
    })
  }
  const [aside, top] = [x + 2.5, floor - 0.95]
  cut(
    cells(
      aside - 0.4,
      top,
      aside + 0.4,
      top,
      aside + 0.55,
      floor,
      aside - 0.55,
      floor,
    ),
    { colors: SILVER, light: 0.5, cut: level(26), lead: 5 },
  )
}

const tier = (
  cut: Cutter,
  [left, top, right, bottom]: readonly [number, number, number, number],
) => {
  slab(cut, [left, top + UNDER_LIP, right, bottom], {
    colors: SPONGE,
    light: 0.46,
    cut: bricks(64, 60, left),
    lead: 6,
  })
  // Icing that ran down, and set
  range(left, right - 1).forEach((x, i) => {
    const long = [1.1, 0.8, 1.35, 0.7][i % 4]
    cut(
      cells(
        x,
        top + UNDER_LIP,
        x + 1,
        top + UNDER_LIP,
        x + 0.98,
        top + long - 0.2,
        x + 0.5,
        top + long + 0.1,
        x + 0.02,
        top + long - 0.2,
      ),
      { colors: CREAM, light: 0.55, unlit: 0.62, lead: 4 },
    )
  })
}

export const giantTable: Character = {
  hues: {
    wall: ["#3a2450", "#432856", "#33244e", "#4a2c54"],
    column: ["#6a4878", "#74507e"],
    niche: ["#54386a", "#5e3e70"],
    deep: ["#281a3c", "#301e42"],
  },
  stone: ["#3a2a4a", "#44304e", "#332848", "#4a3450"],
  window: null,
  shine: { x: at(CANDLES.x), y: at(CANDLES.y) },
  sun: { x: at(60), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    // Wallpaper, with a stripe that a giant would call narrow
    slab(cut, [1, 1, 63, 26], {
      colors: ["#3e2856", "#48305e", "#36264f"],
      light: byCandle,
      unlit: 0.62,
      cut: upright(120),
      inner: 2.2,
    })
    for (const x of range(5, 61, 4)) {
      for (const y of range(4, 24, 5)) {
        cut(ellipse(at(x), at(y + (x % 8 === 1 ? 2.5 : 0)), 30, 44, 8), {
          colors: ["#5a3e74", "#644478"],
          light: byCandle,
          unlit: 0.62,
          cut: fan(at(x), at(y + (x % 8 === 1 ? 2.5 : 0)), 4),
          lead: 3.4,
        })
      }
    }
    // Wainscot, and the dark beneath the table
    slab(cut, [1, 25, 63, 34], {
      colors: ["#33243e", "#3c2a44", "#2c2038"],
      light: glow(32, 34, 26, 0.24, 0.4),
      unlit: 0.62,
      cut: upright(150),
      lead: 6,
    })
    slab(cut, [1, 24.7, 63, 25.1], { colors: ["#5a3e58"], light: 0.4 })
    // A post where two sheets of wallpaper meet
    beam(cut, [32, 1, 32, 34], 16, {
      colors: ["#54385c", "#5e4064"],
      light: 0.38,
      cut: level(210),
    })
    // The window over the sill, with the moon in it
    cut(lancet(at(58), at(16), at(6.4), at(9.4)), {
      colors: WALNUT,
      light: 0.4,
      lead: 7,
    })
    cut(lancet(at(58), at(15.8), at(5.6), at(8.6)), {
      colors: ["#3f5f94", "#4a6c9e", "#385688"],
      light: 0.56,
      unlit: 0.56,
      shines: true,
      cut: shards(84, 11),
      lead: 5,
    })
    cut(ellipse(at(58.6), at(11), 56), {
      colors: ["#dcd8b8", "#e6e2c6"],
      light: 0.62,
      unlit: 0.5,
      shines: true,
      cut: shards(50, 2),
      lead: 5,
    })
    farChair(cut)
    mouseHouse(cut, 23, 34)
    mouseHouse(cut, 39.5, 34)
    candlestick(cut)
    goblet(cut, 16)
    // Legs of the table, turned
    for (const x of [16, 47]) {
      beam(cut, [x, 18, x, 34], [40, 40], {
        colors: WALNUT,
        light: 0.38,
        cut: level(140),
        lead: 6,
      })
      for (const y of [22, 26.5, 31]) {
        cut(ellipse(at(x), at(y), 62, 34, 20), {
          colors: WALNUT,
          light: 0.42,
          cut: upright(40),
          lead: 5,
        })
      }
    }
    cloth(cut)
    napkins(cut)
    // Rungs of the chair, and its front leg
    for (const [row, right] of [
      [22, 9],
      [28, 10],
      [31, 10],
    ]) {
      slab(cut, [3.6, row + 0.2, right, row + 0.62], {
        colors: WALNUT,
        light: 0.46,
        cut: upright(110),
      })
    }
    beam(cut, [9.4, 25.6, 9.4, 34], 19, { colors: WALNUT, cut: level(130) })
    beam(cut, [8.2, 22.4, 8.2, 25.2], 13, { colors: WALNUT })
    // A paper umbrella on a stick, on top of the cake
    beam(cut, [46, 7, 46, 4.3], 6, { colors: SPONGE })
    cut(cells(42.8, 5.3, 43, 4.25, 49, 4.25, 49.2, 5.3, 46, 4.8), {
      colors: ["#5a9a94", "#8a74b0", "#66a69c"],
      light: 0.5,
      cut: fan(at(46), at(3), 40),
      lead: 5,
    })
  },
  holds(cut) {
    // Folds of the napkins, which are as good as steps
    for (const [from, to, row] of [
      [51, 54, 19],
      [51, 55, 22],
      [51, 54, 25],
      [51, 55, 28],
      [51, 54, 31],
      [10, 13, 19],
    ] as const) {
      ledge(cut, [from, to, row], { colors: ["#a8a6d0", "#b6b4da", "#9a98c4"] })
    }
    // Ribs of the umbrella
    ledge(cut, [43, 49, 4], { colors: ["#7ac0b8", "#a894cc", "#88ccc2"] })
  },
  front(cut) {
    // The table top, under its cloth
    cut(box(at(13), at(16 + UNDER_LIP), at(38), at(1.75)), {
      colors: CLOTH,
      light: byCandle,
      unlit: 0.62,
      cut: upright(90),
      lead: 6,
    })
    cut(box(at(13), at(17.3), at(38), at(0.32)), {
      colors: ["#c8a868", "#b89858"],
      light: 0.46,
      cut: upright(30),
      lead: 4,
    })
    slab(cut, [2, 11 + UNDER_LIP, 4, 31], {
      colors: WALNUT,
      light: 0.46,
      cut: level(170),
      lead: 6,
    })
    slab(cut, [4, 25 + UNDER_LIP, 11, 26], {
      colors: ["#7a5a94", "#8664a0"],
      light: 0.48,
      cut: upright(70),
      lead: 6,
    })
    tier(cut, [41, 13, 50, 16])
    tier(cut, [43, 10, 49, 13])
    tier(cut, [44, 7, 48, 10])
  },
}
