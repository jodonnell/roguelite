import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, waking } from "./joinery"

const WOOD = { colors: ["#a85c38", "#b46640", "#984e30"] }
const COPPER = ["#f08038", "#fc9044", "#e0702c"]
const PLATES = [
  ["#3c8cf0", "#4c9afc"],
  ["#fcd48c", "#ffe09c"],
  ["#3cb884", "#4cc490"],
]
/** The floor was here, before it sank. */
const OLD = 14
const FLOOR = 34

const window = (cut: Cutter) => {
  const [x, foot] = [32, 11.4]
  cut(arch(at(x), at(foot), at(9), at(8.6)), {
    ...WOOD,
    light: 0.46,
    cut: fan(at(x), at(7), 24),
    lead: 7,
  })
  cut(arch(at(x), at(foot - 0.4), at(8), at(7.7)), {
    colors: ["#4494f4", "#54a2fc", "#3884e4", "#80bcff"],
    light: (_, y) => 0.6 + (y / at(foot)) * 0.22,
    unlit: 0.4,
    shines: true,
    cut: bricks(96, 88, 5),
    lead: 5.5,
    inner: 3.4,
  })
  for (const u of [-1.4, 1.4]) {
    beam(cut, [x + u, foot - 7.6, x + u, foot - 0.4], 0.16, WOOD)
  }
  beam(cut, [x - 4, 7, x + 4, 7], 0.16, WOOD)
  board(cut, [x - 5, foot, 10, 0.5], { ...WOOD, light: 0.54 })
  // Herbs on the sill, which got too long to reach
  for (const [i, u] of [-3.4, -1.8, 3.2].entries()) {
    cut(
      cells([
        x + u - 0.5,
        foot - 0.9,
        x + u + 0.5,
        foot - 0.9,
        x + u + 0.36,
        foot,
        x + u - 0.36,
        foot,
      ]),
      {
        colors: COPPER,
        light: 0.54,
        lead: 5,
      },
    )
    for (const lean of [-0.6, 0.05, 0.6]) {
      cut(
        limb(
          cells([
            x + u,
            foot - 0.9,
            x + u + lean * 0.5,
            foot - 1.5,
            x + u + lean,
            foot - 1.9 - i * 0.2,
          ]),
          [4, 9, 2],
        ),
        {
          colors: ["#3cb45c", "#48c068"],
          light: 0.5,
          lead: 4,
        },
      )
    }
  }
}

/** The dresser with its plates: too high for anybody now. */
const dresser = (cut: Cutter) => {
  const [from, to] = [38.4, 50.4]
  cut(box(at(from), at(15.4), at(to - from), at(12)), {
    ...WOOD,
    light: 0.36,
    unlit: 0.66,
    cut: strips(0, 66),
    lead: 7,
  })
  for (const [i, y] of [18.6, 22, 25.2].entries()) {
    for (let k = 0; k < 4; k += 1) {
      const x = from + 1.6 + k * 2.95
      if (i === 1 && k === 2) continue
      const big = i === 0 ? 1.18 : 1.06
      cut(ellipse(at(x), at(y - big), at(big), at(big), 26), {
        colors: PLATES[(i + k) % 3],
        light: 0.46,
        unlit: 0.64,
        cut: fan(at(x), at(y - big), 12),
        lead: 5.5,
      })
      cut(ellipse(at(x), at(y - big), at(big * 0.55), at(big * 0.55), 20), {
        colors: PLATES[(i + k + 1) % 3],
        light: 0.5,
        unlit: 0.64,
        cut: shards(28, i + k),
        lead: 4,
        inner: 2,
      })
    }
    board(cut, [from, y, to - from, 0.42], { ...WOOD, light: 0.5 })
  }
  for (const x of [from, to - 0.5]) {
    board(cut, [x, 15, 0.5, 12.6], { ...WOOD, light: 0.48 })
  }
}

/** The hearth, with a hood that swallows the smoke. */
const hearth = (cut: Cutter) => {
  cut(
    cells([
      31.2,
      FLOOR,
      31.2,
      27.4,
      34.6,
      21.4,
      41.4,
      21.4,
      44.8,
      27.4,
      44.8,
      FLOOR,
    ]),
    {
      colors: ["#8c3c8c", "#984698", "#7c347c"],
      light: 0.4,
      unlit: 0.64,
      cut: bricks(94, 50, 7),
      lead: 8,
    },
  )
  cut(arch(at(38), at(FLOOR), at(10.4), at(6.3)), {
    colors: ["#c4602c", "#d06c34"],
    light: (x, y) =>
      0.22 +
      0.44 *
        Math.exp(-((Math.hypot(x - at(38), y - at(FLOOR)) / at(3.4)) ** 2)),
    unlit: 0.66,
    cut: bricks(72, 42, 2),
    lead: 7,
  })
  board(cut, [30.7, 27, 14.6, 0.5], { ...WOOD, light: 0.46 })
  for (const [x, wide] of [
    [35, 2.6],
    [37.2, 2.8],
    [39.6, 2.6],
  ]) {
    cut(cells([x, 33.5, x + wide, 33.3, x + wide, 33.86, x, 34]), {
      ...WOOD,
      light: 0.5,
      cut: strips(0, 60),
      lead: 5,
    })
  }
}

const pan = (cut: Cutter, x: number, y: number, big: number, i: number) => {
  beam(cut, [x, y, x, y + 1.7], 0.14, { colors: ["#7a7494"], light: 0.46 })
  if (i % 3 === 2) {
    // A ladle
    cut(ellipse(at(x), at(y + 2), at(0.42), at(0.36), 16), {
      colors: COPPER,
      light: 0.54,
      lead: 5,
    })
    return
  }
  cut(ellipse(at(x), at(y + 1.6 + big), at(big), at(big), 26), {
    colors: COPPER,
    light: 0.46,
    unlit: 0.64,
    cut: fan(at(x), at(y + 1.6 + big), 11),
    lead: 6,
  })
  cut(ellipse(at(x), at(y + 1.6 + big), at(big * 0.66), at(big * 0.66), 22), {
    colors: COPPER,
    light: 0.56,
    unlit: 0.64,
    cut: strips(0.7, 26),
    lead: 4,
    inner: 2,
  })
}

const crane = (cut: Cutter) => {
  // Its mast is let into the wall at the left, its arm goes all the way across.
  for (const [x, y] of [
    [20, 22.5],
    [44, 20],
  ]) {
    if (x === 20)
      beam(cut, [x - 3.6, y, x + 1, OLD + 0.4], 0.44, { ...WOOD, light: 0.44 })
  }
  beam(cut, [51.4, 18.6, 47, OLD + 0.4], 0.44, { ...WOOD, light: 0.46 })
  board(cut, [12, OLD, 39.4, 0.72], { ...WOOD, light: 0.54 })
  for (let x = 13.4; x < 51; x += 5.3) {
    board(cut, [x, OLD - 0.02, 0.34, 0.8], { colors: ["#8a86a8"], light: 0.54 })
  }
  for (const [i, x] of [19.6, 21.8, 24, 26.3, 28.6, 31].entries()) {
    pan(cut, x, OLD + 0.7, 0.86 - (i % 2) * 0.2, i)
  }
}

/** What it sank past, and nobody had seen for an age: bones of a fish, a shell, a spoon. */
const passed = (cut: Cutter) => {
  const bone = { colors: ["#e4b8dc", "#d8a8d0"], light: 0.44, lead: 4.4 }
  const [x, y] = [24.2, 23.7]
  cut(limb(cells([x, y, x + 2.6, y + 0.2, x + 5.4, y - 0.2]), [7, 7, 4]), {
    ...bone,
    cut: strips(0, 40),
  })
  for (const i of [0, 1, 2, 3, 4, 5]) {
    const long = 1.3 - i * 0.15
    const from = x + 0.8 + i * 0.72
    for (const way of [-1, 1])
      cut(
        limb(
          cells([
            from,
            y + 0.1 + way * 0.2,
            from + 0.3,
            y + way * long * 0.7,
            from + 0.7,
            y + 0.1 + way * long,
          ]),
          [5, 4, 2],
        ),
        bone,
      )
  }
  cut(
    cells([
      x + 0.2,
      y - 0.9,
      x - 1,
      y - 0.7,
      x - 2,
      y + 0.1,
      x - 1.2,
      y + 0.3,
      x - 1.9,
      y + 0.6,
      x - 0.9,
      y + 0.9,
      x + 0.3,
      y + 0.9,
    ]),
    { ...bone, isSoft: true },
  )
  cut(ellipse(at(x - 0.7), at(y - 0.05), 10, 10, 12), {
    colors: ["#3c1c48"],
    light: 0.24,
    lead: 3,
  })
  cut(
    cells([
      x + 5.3,
      y - 0.2,
      x + 6.5,
      y - 1.3,
      x + 6.2,
      y - 0.1,
      x + 6.6,
      y + 0.9,
    ]),
    bone,
  )
  // A shell, wound up
  const shell = { x: 48.8, y: 30.6 }
  for (const [size, light] of [
    [1.4, 0.44],
    [0.95, 0.5],
    [0.5, 0.56],
  ])
    cut(
      ellipse(
        at(shell.x + (1.4 - size) * 0.35),
        at(shell.y + (1.4 - size) * 0.2),
        at(size),
        at(size * 0.94),
        28,
      ),
      {
        ...bone,
        light,
        cut: fan(at(shell.x + 0.2), at(shell.y), Math.round(size * 12)),
      },
    )
  // A spoon of somebody who sank before
  cut(limb(cells([23.4, 28.6, 26.6, 26.6]), [4, 7]), bone)
  cut(
    cells([
      26.4, 26.9, 26.9, 25.9, 28, 25.5, 28.3, 26.1, 27.7, 26.9, 26.7, 27.2,
    ]),
    { ...bone, isSoft: true },
  )
}

const table = (cut: Cutter) => {
  for (const x of [29.6, 32.9]) {
    cut(
      limb(
        cells([x, 31.5, x - 0.05, 32.4, x + 0.05, 33.2, x, FLOOR]),
        [15, 11, 15, 9],
      ),
      {
        ...WOOD,
        light: 0.48,
        cut: (_, y) => Math.floor(y / 34),
        lead: 5,
      },
    )
  }
  beam(cut, [29.6, 33, 33, 33], 0.2, WOOD)
  board(cut, [29, 31, 5, 0.6], { ...WOOD, light: 0.56 })
}

const larder = (cut: Cutter) => {
  cut(box(at(4), at(30), at(20), at(4)), {
    colors: ["#2c2c84", "#343490", "#262674"],
    light: 0.38,
    unlit: 0.62,
    cut: bricks(88, 46, 3),
    lead: 6,
  })
  board(cut, [9, 31.7, 11.4, 0.26], { ...WOOD, light: 0.46 })
  for (let i = 0; i < 8; i += 1) {
    const x = 9.6 + i * 1.36
    const high = 0.7 + ((i * 5) % 3) * 0.17
    cut(cells([x, 31.7, x, 31.7 - high, x + 0.9, 31.7 - high, x + 0.9, 31.7]), {
      colors: PLATES[i % 3],
      light: 0.44,
      unlit: 0.62,
      cut: (_, y) => (y < at(31.9 - high) ? 0 : 1),
      lead: 5,
    })
  }
  // Onions on a string, and a ham
  for (const x of [6.4, 21.8]) {
    beam(cut, [x, 30, x, 31.8], 0.08, WOOD)
    for (const [i, y] of [30.6, 31.1, 31.6].entries()) {
      cut(ellipse(at(x + (i % 2 ? 0.16 : -0.16)), at(y), 19, 17, 14), {
        colors: ["#e8a848", "#f4b454"],
        light: 0.48,
        cut: fan(at(x), at(y - 0.4), 5),
        lead: 4,
      })
    }
  }
}

export const sunkenKitchen: Character = {
  hues: {
    wall: ["#5c2c60", "#683468", "#502654"],
    column: ["#6a5068"],
    niche: ["#4a4068"],
    deep: ["#241c38"],
  },
  stone: ["#5c4a50", "#66535a", "#524148", "#6e5a5e"],
  stoneCut: shards(102, 9),
  window: null,
  shine: { x: at(32), y: at(7) },
  sun: { x: at(27), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back: waking((cut) => {
    // Where the kitchen was, there are tiles.
    cut(box(0, 0, at(64), at(OLD)), {
      colors: ["#2c5cb4", "#3466c0", "#2652a4", "#4072cc"],
      light: 0.4,
      unlit: 0.62,
      cut: bricks(82, 82, 2),
      inner: 2.6,
    })
    // Below that, only what it sank through
    cut(box(0, at(OLD), at(64), at(22)), {
      colors: ["#6c3070", "#783878", "#5c2864", "#843c74"],
      light: (_, y) => 0.4 - ((y - at(OLD)) / at(20)) * 0.08,
      unlit: 0.62,
      cut: (x, y) => {
        const layer = Math.floor((y + Math.sin(x / 260) * 40) / 92)
        return (
          layer * 60 + Math.floor((x + layer * 70) / (170 + (layer % 3) * 40))
        )
      },
      lead: 6,
      inner: 2.8,
    })
    cut(
      cells([
        0,
        OLD - 0.7,
        64,
        OLD - 0.7,
        64,
        OLD + 0.1,
        60,
        OLD + 0.3,
        48,
        OLD + 0.06,
        30,
        OLD + 0.34,
        12,
        OLD + 0.1,
        0,
        OLD + 0.1,
      ]),
      {
        ...WOOD,
        light: 0.44,
        cut: strips(0, 190),
        lead: 6,
      },
    )
    passed(cut)
    window(cut)
    dresser(cut)
    hearth(cut)
    crane(cut)
    larder(cut)
    table(cut)
  }),
}
