import { bricks, fan, shards } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { mouse } from "./smallLife"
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

const ASH = ["#8c5088", "#985a94", "#7e467a", "#a464a0"]
const RINDS = [
  ["#1ca878", "#28b484"],
  ["#b04cd0", "#bc5adc"],
  ["#e85c8c", "#f46c9a"],
  ["#3480e8", "#448ef4"],
]
const CURD = ["#ffd878", "#ffe28c", "#f8cc68"]
/** A round window like a whole cheese, over the middle of the slope. */
const MILK = { x: 23.4, y: 15.6 }
const byMilk = glow(MILK.x, MILK.y, 17, 0.32, 0.6)

const window = (cut: Cutter) => {
  const { x, y } = MILK
  cut(ellipse(at(x), at(y), at(4.7)), {
    colors: ASH,
    light: 0.44,
    cut: fan(at(x), at(y), 24),
    lead: 7,
  })
  cut(ellipse(at(x), at(y), at(4.2)), {
    colors: ["#ffe094", "#ffeaac", "#fcd480", "#fff2c4"],
    light: 0.6,
    unlit: 0.55,
    shines: true,
    cut: fan(at(x), at(y), 10, [at(1.2), at(2.8)]),
    lead: 6,
    inner: 4.4,
  })
  // Holes, so that nobody forgets what is made here
  for (const [u, v, r] of [
    [-1.9, -1.4, 0.5],
    [1.5, -2.3, 0.34],
    [2.1, 0.9, 0.58],
    [-0.9, 2.2, 0.42],
  ]) {
    cut(ellipse(at(x + u), at(y + v), at(r)), {
      colors: ["#d88c3c"],
      light: 0.56,
      unlit: 0.6,
      lead: 5,
    })
  }
}

/** Cheeses that are still too young to roll. */
const rack = (
  cut: Cutter,
  left: number,
  right: number,
  row: number,
  seed: number,
) => {
  slab(cut, [left, row + 0.2, right, row + 0.52], {
    colors: ASH,
    light: 0.5,
    cut: upright(85),
  })
  let x = left + 0.75
  for (let i = seed; x < right - 0.4; i += 1) {
    const r = 0.42 + ((i * 7) % 4) * 0.09
    cut(ellipse(at(x), at(row - r), at(r)), {
      colors: RINDS[i % RINDS.length],
      light: 0.42,
      unlit: 0.62,
      lead: 4.6,
    })
    cut(ellipse(at(x), at(row - r), at(r * 0.7)), {
      colors: CURD,
      light: 0.4,
      unlit: 0.62,
      cut: fan(at(x), at(row - r), 5),
      lead: 3,
      inner: 2,
    })
    x += 1.2 + ((i * 5) % 3) * 0.32
  }
}

const churn = (cut: Cutter, x: number, foot: number, big: number) => {
  cut(
    cells(
      x - 0.8 * big,
      foot,
      x - 0.8 * big,
      foot - 1.5 * big,
      x - 0.42 * big,
      foot - 2 * big,
      x - 0.5 * big,
      foot - 2.4 * big,
      x + 0.5 * big,
      foot - 2.4 * big,
      x + 0.42 * big,
      foot - 2 * big,
      x + 0.8 * big,
      foot - 1.5 * big,
      x + 0.8 * big,
      foot,
    ),
    {
      colors: ["#78b4f0", "#8cc4fc", "#68a4e0"],
      light: 0.46,
      unlit: 0.64,
      cut: level(40),
      lead: 5,
    },
  )
}

/** Two aprons, on two pegs that are as far from each other as can be. */
const apron = (cut: Cutter, x: number, colors: readonly string[]) => {
  cut(ellipse(at(x), at(8), 9), { colors: ASH, light: 0.5, lead: 4 })
  cut(
    cells(
      x - 0.35,
      8.1,
      x + 0.35,
      8.1,
      x + 0.5,
      9.3,
      x + 0.95,
      9.6,
      x + 1.05,
      11.7,
      x - 1.05,
      11.7,
      x - 0.95,
      9.6,
      x - 0.5,
      9.3,
    ),
    { colors, light: 0.44, unlit: 0.62, cut: upright(26), lead: 5 },
  )
}

const cask = (cut: Cutter, x: number) => {
  const y = 32.1
  cut(ellipse(at(x), at(y), at(1.75)), {
    colors: ["#a85c34", "#b4683c", "#9a502c"],
    light: 0.42,
    unlit: 0.64,
    cut: upright(36),
    lead: 6,
  })
  cut(ellipse(at(x), at(y), at(1.35)), {
    colors: ["#d87c3c", "#cc7034", "#e48a48"],
    light: 0.42,
    unlit: 0.64,
    cut: upright(44),
    lead: 5,
  })
  slab(cut, [x - 0.16, y + 0.7, x + 0.16, y + 1.25], {
    colors: ASH,
    light: 0.5,
  })
}

export const crookedClimb: Character = {
  hues: {
    wall: ["#4c8c2c", "#569830", "#427e2a", "#64a438"],
    column: ["#7cb04c", "#88bc58"],
    niche: ["#3c7830", "#468434"],
    deep: ["#1c4c24", "#22562a"],
  },
  stone: ["#4c3470", "#563c7c", "#422c64", "#62488a"],
  window: null,
  shine: { x: at(MILK.x), y: at(MILK.y) },
  sun: { x: at(14), y: -480 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [1, 0, 63, 30], {
      colors: ["#4c9430", "#58a034", "#42862c", "#6cb03c"],
      light: byMilk,
      unlit: 0.62,
      cut: shards(128, 6),
      inner: 2.4,
    })
    // Posts of the great shed that was built over the hill
    for (const x of [14.5, 34.6, 45, 60.6]) {
      beam(cut, [x, 0, x, 30], 15, {
        colors: ASH,
        light: 0.32,
        cut: level(200),
      })
    }
    window(cut)
    for (const x of [1.4, 5.5, 9.6]) {
      beam(cut, [x, x > 9 ? 5 : 3, x, 29], 9, {
        colors: ASH,
        light: 0.42,
        cut: level(190),
      })
    }
    const racks = [
      [26, 1, 7],
      [23, 3, 14],
      [20, 1, 5],
      [20, 11, 13],
      [17, 9, 16],
      [11, 1, 6],
      [8, 8, 10],
      [6, 12, 16],
    ] as const
    beam(cut, [12, 17.4, 12, 23], 8, { colors: ASH, light: 0.42 })
    // What the cupboard stands on
    slab(cut, [5.3, 20, 9.8, 20.42], {
      colors: ASH,
      light: 0.46,
      cut: upright(85),
    })
    racks.forEach(([row, left, right], i) => rack(cut, left, right, row, i * 3))
    slab(cut, [2.6, 4.2, 10.4, 4.52], {
      colors: ASH,
      light: 0.5,
      cut: upright(85),
    })
    // The dairy: churns by the door, and the brothers' aprons
    churn(cut, 60, 14, 0.9)
    churn(cut, 61.6, 14, 0.7)
    apron(cut, 48.4, ["#ff8cb4", "#ff9cc0"])
    apron(cut, 58.4, ["#5cc8f4", "#70d4fc"])
    churn(cut, 13.6, 29, 0.8)
    // The cellar is brown and cool, with one row of casks
    slab(cut, [3, 29.8, 63, 34], {
      colors: ["#6c3470", "#783c7c", "#602c64", "#84488a"],
      light: glow(35, 28, 14, 0.3, 0.48),
      unlit: 0.62,
      cut: bricks(110, 56, 4),
      inner: 2.4,
    })
    slab(cut, [32, 21.6, 38, 30], {
      colors: ["#6c3470", "#783c7c"],
      light: glow(35, 21, 7, 0.32, 0.5),
      unlit: 0.62,
      cut: bricks(96, 50, 7),
    })
    range(12, 56, 4.4).forEach((x) => {
      if (x < 30 || x > 40) cask(cut, x)
    })
    cut(arch(at(35.4), at(34), at(4.4), at(3.1)), {
      colors: ["#a05a34", "#ac643c"],
      light: 0.44,
      cut: fan(at(35.4), at(34), 12, [at(1.6)]),
    })
    // What the hatch, the ladder and the landing are nailed to
    for (const x of [33.3, 37.6]) {
      beam(cut, [x, 22.4, x, 34], 8, {
        colors: ASH,
        light: 0.44,
        cut: level(150),
      })
    }
    for (const [row, left, right] of [
      [22, 32, 38],
      [25, 35, 38],
      [28, 32, 35],
      [31, 33, 39],
    ])
      slab(cut, [left, row + 0.2, right, row + 0.5], {
        colors: ASH,
        light: 0.5,
        cut: upright(75),
      })
    beam(cut, [38.7, 31.3, 38.7, 34], 8, { colors: ASH, light: 0.44 })
    // Nobody makes so much cheese without them.
    mouse(cut, at(30.4), at(34))
    mouse(cut, at(41), at(34), -1)
    mouse(cut, at(6.6), at(26), -1)
  },
  front(cut) {
    // The cupboard for the cheeses that are not to be touched
    slab(cut, [7, 14 + UNDER_LIP, 9, 20], {
      colors: ASH,
      light: 0.46,
      cut: level(120),
      lead: 6,
    })
    for (const y of [14.75, 17.4]) {
      slab(cut, [7.3, y, 8.7, y + 2.2], {
        colors: ["#2c9c8c", "#38a898", "#248e80"],
        light: 0.44,
        cut: fan(at(8), at(y + 1.1), 8),
        lead: 5,
        inner: 2.4,
      })
      cut(ellipse(at(8), at(y + 1.1), 9), {
        colors: CURD,
        light: 0.46,
        lead: 4,
      })
    }
  },
}
