import { fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, waking } from "./joinery"

const ROPE = { colors: ["#a8946c"], light: 0.46 }
const WOOD = { colors: ["#6a5470", "#745e7a", "#5e4a66"] }
const GOLD = { colors: ["#c89a48", "#b88a3c"], light: 0.56 }
const CLOTH = ["#4a5ca8", "#5468b4", "#40509a"]
const APEX = { x: at(16), y: at(-3) }

/** The canvas: broad stripes that all come from the top. */
const canvas = (cut: Cutter) => {
  const stripe = (from: number, to: number) => {
    // In a round tent, those at the sides look narrower.
    const x = (part: number) => 16 + Math.sin(part * 1.35) * 17
    return cells([
      16 + from * 1.6,
      0.4,
      16 + to * 1.6,
      0.4,
      x(to),
      9,
      x(to) * 1.02 - 0.32,
      17,
      x(from) * 1.02 - 0.32,
      17,
      x(from),
      9,
    ])
  }
  const count = 15
  for (let i = 0; i < count; i += 1) {
    const from = (i / count) * 2 - 1
    const to = ((i + 1) / count) * 2 - 1
    cut(stripe(from, to), {
      colors: i % 2 ? ["#3a3f78", "#40467f"] : ["#6e6488", "#776d92"],
      light: (_, y) => 0.34 + 0.16 * Math.exp(-(((y - at(9)) / at(5)) ** 2)),
      unlit: 0.6,
      cut: (_, y) => Math.floor(y / 150 + i * 0.4),
      lead: 5,
      inner: 2.2,
    })
  }
  // The valance, where the roof ends and the wall begins
  for (let i = 0; i < 20; i += 1) {
    const x = 1 + i * 1.5
    cut(
      cells([
        x,
        8,
        x + 1.5,
        8,
        x + 1.5,
        8.7,
        x + 1.1,
        9.15,
        x + 0.75,
        9.3,
        x + 0.4,
        9.15,
        x,
        8.7,
      ]),
      {
        colors: i % 2 ? ["#5a7cb8"] : ["#8a7ab0"],
        light: 0.44,
        unlit: 0.62,
        lead: 5,
      },
    )
  }
  beam(cut, [1, 8, 31, 8], 0.2, GOLD)
}

/** The table, and the cloth over it. Something is kept under there. */
export const table = (cut: Cutter) => {
  cut(box(at(7.6), at(13.2), at(16.8), at(2.8)), {
    colors: ["#2a2850", "#302e58"],
    light: 0.3,
    unlit: 0.62,
    cut: strips(0, 90),
    lead: 6,
  })
  for (const x of [8, 23.4]) {
    cut(
      limb(
        cells([x + 0.3, 13.6, x + 0.22, 14.5, x + 0.4, 15.2, x + 0.3, 16]),
        [16, 11, 16, 12],
      ),
      {
        ...WOOD,
        light: 0.5,
        cut: (_, y) => Math.floor(y / 36),
        lead: 6,
      },
    )
  }
  for (let i = 0; i < 9; i += 1) {
    const x = 7 + i * 2
    cut(
      cells([
        x,
        13.3,
        x + 2,
        13.3,
        x + 2,
        13.9,
        x + 1.5,
        14.6,
        x + 1,
        14.9,
        x + 0.5,
        14.6,
        x,
        13.9,
      ]),
      {
        colors: CLOTH,
        light: 0.52,
        unlit: 0.62,
        cut: fan(at(x + 1), at(12.4), 26),
        lead: 5.5,
        inner: 2.4,
      },
    )
    // A button on each point: he was a tailor.
    cut(ellipse(at(x + 1), at(14.35), 13, 13, 14), {
      ...GOLD,
      light: 0.66,
      lead: 4,
    })
    for (const u of [-4, 4]) {
      cut(ellipse(at(x + 1) + u, at(14.35), 2.4, 2.4, 6), {
        colors: ["#4a3a30"],
        light: 0.3,
        lead: 0.6,
      })
    }
  }
  cut(box(at(7), at(13), at(18), at(0.44)), {
    colors: CLOTH,
    light: 0.6,
    cut: strips(0, 120),
    lead: 6,
  })
}

/** What can be won, as long as nobody asks for it: the best of his shop. */
export const prizes = (cut: Cutter, from: number, isLeft: boolean) => {
  for (const x of [from + 0.3, from + 4.7]) {
    beam(cut, [x, 1, x, 7.2], 0.09, ROPE)
  }
  board(cut, [from, 7, 5, 0.42], { ...WOOD, light: 0.54 })
  if (isLeft) {
    // Half a coat, on a stand
    const x = from + 3.4
    beam(cut, [x, 7, x, 4.2], 0.12, GOLD)
    cut(
      cells([
        x - 0.7,
        6.4,
        x - 0.9,
        4.7,
        x - 0.24,
        4.3,
        x + 0.24,
        4.3,
        x + 0.9,
        4.7,
        x + 0.7,
        6.4,
      ]),
      {
        colors: ["#4f8a84", "#5a968e"],
        light: 0.48,
        unlit: 0.62,
        cut: strips(Math.PI / 2, 29),
        lead: 6,
      },
    )
    return
  }
  // Reels of thread
  for (const [i, x] of [2.6, 3.5].entries()) {
    const high = 1.1 + i * 0.3
    for (const y of [7 - high, 6.84]) {
      cut(box(at(from + x), at(y), at(0.8), at(0.17)), { ...GOLD, lead: 4 })
    }
    cut(box(at(from + x + 0.1), at(7.17 - high), at(0.6), at(high - 0.33)), {
      colors: [
        ["#8a6ab8", "#7c5eaa"],
        ["#5a9a7a", "#4e8c6e"],
      ][i],
      light: 0.5,
      cut: strips(Math.PI / 2, 9),
      lead: 4,
      inner: 1.4,
    })
  }
}

export const thimbleWell: Character = {
  hues: {
    wall: ["#34386c", "#3a3e74", "#2e3262"],
    column: ["#6a6088"],
    niche: ["#4a4c88"],
    deep: ["#201f42"],
  },
  stone: ["#3a3650", "#42405a", "#343048", "#4a4660"],
  window: null,
  shine: { x: APEX.x, y: at(10) },
  sun: { x: APEX.x, y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back: waking((cut) => {
    cut(box(0, 0, at(32), at(18)), {
      colors: ["#28264c"],
      light: 0.3,
      unlit: 0.62,
    })
    canvas(cut)
    // The swing under the hatch, for who left in a hurry
    for (const x of [14.3, 17.7]) beam(cut, [x, 0, x, 4.2], 0.1, ROPE)
    board(cut, [14, 4, 4, 0.4], { ...WOOD, light: 0.56 })
    prizes(cut, 7, true)
    prizes(cut, 20, false)
    // The board for the score
    for (const x of [14.4, 17.6]) beam(cut, [x, 4.4, x, 7.4], 0.07, ROPE)
    cut(
      cells([
        13.5, 7.2, 18.5, 7.2, 18.8, 8.05, 18.5, 8.9, 13.5, 8.9, 13.2, 8.05,
      ]),
      {
        ...WOOD,
        light: 0.5,
        cut: strips(0, 100),
        lead: 6.5,
      },
    )
    table(cut)
  }),
}
