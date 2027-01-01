import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, shelf, waking } from "./joinery"

const WOOD = { colors: ["#7a5644", "#86604c", "#6c4c3c"] }
const PLASTER = ["#8a86a0", "#9490aa", "#807c96"]
const LEAF = ["#4f8a5e", "#5a9668"]

/** The parlour that it hangs in, papered with weather. */
const parlour = (cut: Cutter) => {
  cut(box(0, 0, at(32), at(36)), {
    colors: ["#2a4a6c", "#2f5175", "#264364", "#355a7e"],
    light: (_, y) => 0.44 - (y / at(36)) * 0.1,
    unlit: 0.6,
    cut: (x, y) => {
      // Isobars, as on a chart
      const high = Math.hypot(x - at(7), (y - at(11)) * 0.8)
      const low = Math.hypot(x - at(26), (y - at(25)) * 0.8)
      return (
        Math.floor((high - low + 3000) / 104) * 50 +
        Math.floor((high + low) / 260)
      )
    },
    lead: 5,
    inner: 3.2,
  })
  // A high and a low, pinned on it
  for (const [x, y, isHigh] of [
    [4.6, 9.6, 1],
    [27.4, 24.6, 0],
  ]) {
    cut(ellipse(at(x), at(y), at(1), at(1), 24), {
      colors: isHigh ? ["#c8a860"] : ["#6a78a8"],
      light: 0.46,
      unlit: 0.62,
      cut: fan(at(x), at(y), 12),
      lead: 6,
    })
    beam(cut, [x, y + 0.45, x, y - 0.45], 0.16, {
      colors: ["#2a2c50"],
      light: 0.3,
    })
    for (const side of [-1, 1]) {
      const [from, to] = isHigh ? [y - 0.05, y - 0.5] : [y + 0.05, y + 0.5]
      beam(cut, [x + side * 0.36, from, x, to], 0.14, {
        colors: ["#2a2c50"],
        light: 0.3,
      })
    }
  }
}

const windows = (cut: Cutter) => {
  for (const x of [6.4, 25.6]) {
    cut(arch(at(x), at(24.6), at(3.6), at(5)), {
      ...WOOD,
      light: 0.42,
      cut: fan(at(x), at(21), 17),
      lead: 7,
    })
    cut(arch(at(x), at(24.3), at(2.9), at(4.4)), {
      colors:
        x < 16
          ? ["#5a78a4", "#6684b0", "#506e9a"]
          : ["#7ca0c0", "#8cb0cc", "#6e94b6"],
      light: 0.7,
      unlit: 0.42,
      shines: true,
      cut: x < 16 ? strips(1.2, 32) : shards(58, 5),
      lead: 5,
      inner: 3,
    })
  }
}

const balconies = (cut: Cutter) => {
  const wood = { ...WOOD, light: 0.54 }
  for (const [from, to, y] of [
    [9, 13, 28],
    [19, 23, 28],
    [8, 13, 16],
    [19, 24, 16],
  ]) {
    const isLeft = from < 16
    const [wall, edge] = isLeft ? [to, from + 0.7] : [from, to - 0.7]
    beam(cut, [wall, y + 2.1, edge, y + 0.3], 0.3, { ...WOOD, light: 0.44 })
    // A rail with hearts sawn out, and geraniums that aren't red
    for (let x = from + 0.24; x < to - 0.2; x += 0.74) {
      board(cut, [x, y - 0.9, 0.5, 0.9], { ...WOOD, light: 0.36 })
    }
    board(cut, [from, y - 1.06, to - from, 0.24], { ...WOOD, light: 0.42 })
    board(cut, [from, y, to - from, 0.44], wood)
  }
  shelf(cut, 1, 6, 19, wood)
  shelf(cut, 26, 31, 19, wood)
  // The vane on the ridge: a hen that points where the wind has gone
  beam(cut, [16, 7, 16, 2.8], 0.2, { colors: ["#8a86a8"], light: 0.5 })
  board(cut, [13, 4, 6, 0.36], { colors: ["#a07c44", "#8c6c3a"], light: 0.56 })
  cut(
    cells([
      15, 3.1, 14.2, 2.3, 15.2, 2.3, 16.4, 2.5, 16.9, 1.7, 17.5, 1.9, 17.9, 2.2,
      17.4, 2.3, 17.1, 3, 16.2, 3.4,
    ]),
    {
      colors: ["#c89a48", "#b88a3c"],
      light: 0.6,
      unlit: 0.64,
      cut: strips(0.6, 26),
      lead: 6,
    },
  )
}

/** What catches his rain, and what grows in her sun. */
const garden = (cut: Cutter) => {
  cut(cells([4.3, 31, 8.7, 31, 8.95, 32.5, 8.6, 34, 4.4, 34, 4.05, 32.5]), {
    ...WOOD,
    light: 0.48,
    cut: strips(Math.PI / 2, 44),
    lead: 7,
  })
  for (const y of [31.6, 33.2])
    board(cut, [4.1, y, 4.8, 0.22], { colors: ["#8a86a8"], light: 0.5 })
  board(cut, [4, 31, 5, 0.36], { ...WOOD, light: 0.56 })
  for (const x of [23.5, 27])
    board(cut, [x, 31.2, 0.44, 2.8], { ...WOOD, light: 0.46 })
  board(cut, [23.4, 32.6, 4.2, 0.3], { ...WOOD, light: 0.42 })
  board(cut, [23, 31, 5, 0.42], { ...WOOD, light: 0.56 })
  for (const [i, x] of [24.2, 25.4, 26.5].entries()) {
    cut(cells([x - 0.3, 31.95, x + 0.4, 31.95, x + 0.3, 32.6, x - 0.2, 32.6]), {
      colors: ["#a06c48"],
      light: 0.46,
      lead: 4,
    })
    cut(ellipse(at(x + 0.05), at(31.75), 17 + i * 2, 15, 12), {
      colors: LEAF,
      light: 0.46,
      cut: fan(at(x), at(32), 8),
      lead: 4,
    })
  }
  // The legs that the house stands on
  for (const x of [13.2, 18]) {
    cut(limb(cells([x + 0.4, 28.8, x + 0.4, 34]), [19, 24]), {
      ...WOOD,
      light: 0.46,
      cut: strips(Math.PI / 2 - 0.1, 22),
      lead: 7,
    })
  }
  beam(cut, [13.8, 29.4, 18.2, 29.4], 0.4, WOOD)
}

/** The front of the house, on its stone. */
const house = (cut: Cutter) => {
  cut(box(at(13.12), at(10.95), at(5.76), at(17.9)), {
    colors: PLASTER,
    light: 0.46,
    unlit: 0.62,
    cut: shards(120, 7),
    lead: 6,
    inner: 2.6,
  })
  const timber = { ...WOOD, light: 0.46 }
  for (const x of [13.1, 18.5]) board(cut, [x, 10.95, 0.4, 17.9], timber)
  for (const y of [11, 15.2, 19.2, 25.1, 28.4])
    board(cut, [13.1, y, 5.8, 0.42], timber)
  for (const [y1, y2] of [
    [15.2, 11.4],
    [28.4, 25.5],
  ]) {
    beam(cut, [13.4, y1, 15.9, y2], 0.32, timber)
    beam(cut, [18.6, y1, 16.1, y2], 0.32, timber)
  }
  // Two front doors, side by side: his and hers
  for (const [i, x] of [14.75, 17.25].entries()) {
    cut(arch(at(x), at(25.1), at(2.1), at(4.6)), {
      ...WOOD,
      light: 0.44,
      cut: fan(at(x), at(21.8), 14),
      lead: 6,
    })
    cut(arch(at(x), at(25.1), at(1.5), at(4.1)), {
      colors: i ? ["#a8884c", "#b49458"] : ["#4c5a8c", "#566498"],
      light: 0.46,
      unlit: 0.62,
      cut: strips(Math.PI / 2, 24),
      lead: 5.5,
    })
    cut(ellipse(at(x + (i ? -0.45 : 0.45)), at(23.2), 6, 6, 10), {
      colors: ["#e0b45c"],
      light: 0.7,
      lead: 3,
    })
  }
  // The wedding, under glass
  cut(ellipse(at(16), at(17.4), at(1.1), at(1.35), 26), {
    ...WOOD,
    light: 0.5,
    cut: fan(at(16), at(17.4), 14),
    lead: 6,
  })
  cut(ellipse(at(16), at(17.4), at(0.8), at(1.05), 24), {
    colors: ["#c8bc9c", "#d2c6a6"],
    light: 0.5,
    unlit: 0.62,
    cut: strips(0.2, 40),
    lead: 4,
  })
  for (const [side, colors] of [
    [-1, ["#4a5a80"]],
    [1, ["#e8dcc0"]],
  ] as const) {
    const x = 16 + side * 0.28
    cut(
      cells([x - 0.24, 18.1, x - 0.16, 17.4, x + 0.16, 17.4, x + 0.24, 18.1]),
      { colors, light: 0.44, lead: 3 },
    )
    cut(ellipse(at(x), at(17.18), 9, 10, 10), {
      colors: ["#c89a78"],
      light: 0.5,
      lead: 3,
    })
  }
  // Shingles, and the round window in the gable
  cut(
    cells([
      7.1, 10.14, 9, 10.14, 15, 7.16, 17, 7.16, 23, 10.14, 24.9, 10.14, 24.9,
      10.9, 7.1, 10.9,
    ]),
    {
      colors: ["#7a5a8c", "#866698", "#6e507e"],
      light: 0.48,
      unlit: 0.62,
      cut: bricks(46, 34, 3),
      lead: 6.5,
      inner: 2.4,
    },
  )
  cut(ellipse(at(16), at(9.9), at(1.3), at(1.3), 26), {
    ...WOOD,
    light: 0.48,
    cut: fan(at(16), at(9.9), 14),
    lead: 6,
  })
  cut(ellipse(at(16), at(9.9), at(1), at(1), 24), {
    colors: ["#3c5a90"],
    light: 0.44,
    unlit: 0.6,
    lead: 5,
  })
}

export const twoStairs: Character = {
  hues: {
    wall: ["#2a4a6c", "#305276", "#264264"],
    column: ["#6a6884"],
    niche: ["#3a5a80"],
    deep: ["#182c48"],
  },
  stone: ["#58505c", "#625a68", "#4c4652", "#6c6472"],
  window: null,
  shine: { x: at(16), y: at(6) },
  sun: { x: at(16), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back: waking((cut) => {
    parlour(cut)
    windows(cut)
    balconies(cut)
    garden(cut)
    // A jackdaw's nest hangs under the eaves, by two cords.
    for (const side of [-0.7, 0.7]) {
      const cord = [24.5 + side * 0.4, 11, 24.5 + side, 14.5] as const
      beam(cut, cord, 0.08, { colors: ["#8a7a6c", "#9a8a78"], light: 0.5 })
    }
  }),
  front: waking(house),
}
