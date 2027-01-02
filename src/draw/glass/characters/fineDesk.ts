import { CELL } from "@/src/sim/grid"
import { bricks, fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { ledge } from "./holding"

const at = (cells: number) => cells * CELL
const WOOD = ["#5a3040", "#663648", "#522a40", "#6e3e48"]
const DARK = ["#38203a", "#40243e", "#321c38"]
const FELT = ["#2c6a58", "#327260", "#286052"]
const PAPER = ["#b8a888", "#a89878", "#c4b694"]
const LAMP = { x: at(16), y: at(7.15) }

const board = (
  cut: Cutter,
  x: number,
  y: number,
  w: number,
  h: number,
  light = 0.4,
) =>
  cut(box(at(x), at(y), at(w), at(h)), {
    colors: WOOD,
    light,
    unlit: 0.72,
    cut: w > h ? strips(0, 118) : strips(Math.PI / 2, 104),
    lead: 6,
  })

/** The legs of the desk, with a frame around where drawers are. */
const pedestal = (cut: Cutter, x: number) => {
  board(cut, x, 10.2, 5.6, 5.8)
  cut(box(at(x + 0.4), at(10.6), at(4.8), at(5.1)), {
    colors: DARK,
    light: 0.32,
    unlit: 0.8,
    cut: strips(0, 96),
    lead: 5,
  })
}

/** Holes for letters. Some of them are looked out of. */
const pigeonholes = (cut: Cutter) => {
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 7; column += 1) {
      const x = at(10.1) + column * at(1.7)
      const y = at(4.7) + row * at(1.36)
      if (row > 0 && column > 0 && column < 6) continue
      cut(box(x, y, at(1.5), at(1.2)), {
        colors: DARK,
        light: 0.3,
        unlit: 0.8,
        lead: 5,
      })
      const kind = (row * 7 + column * 5) % 4
      if (kind === 3) {
        for (const side of [-1, 1]) {
          cut(ellipse(x + at(0.75) + side * 13, y + at(0.62), 8, 10, 12), {
            colors: ["#ffe08a"],
            light: 0.62,
            unlit: 0.9,
            lead: 3.4,
          })
          cut(ellipse(x + at(0.75) + side * 13 + 3, y + at(0.66), 3, 5, 8), {
            colors: ["#1c1230"],
            light: 0.2,
            lead: 1,
          })
        }
        continue
      }
      for (let i = 0; i <= kind; i += 1) {
        const left = x + 12 + i * 20
        cut(
          [
            left,
            y + 66,
            left + 5,
            y + 20,
            left + 38,
            y + 14,
            left + 32,
            y + 66,
          ],
          {
            colors: PAPER,
            light: 0.48,
            unlit: 0.6,
            lead: 3.6,
          },
        )
      }
    }
  }
}

/** The lamp that was left on. All of the light in the room is from it. */
const lamp = (cut: Cutter) => {
  const { x, y } = LAMP
  const brass = { colors: ["#a87a30", "#b88a3a"], light: 0.6, unlit: 0.7 }
  cut(limb([x, at(10), x - 14, at(9), x + 6, y], [11, 9, 8]), brass)
  cut(ellipse(x, at(9.88), 74, 17, 22), {
    ...brass,
    cut: fan(x, at(9.88), 8),
  })
  // Light under the shade
  cut([x - 146, y + 16, x + 146, y + 16, x + 250, at(10), x - 250, at(10)], {
    colors: ["#e8d070", "#d8c868", "#c0c468"],
    light: 0.66,
    unlit: 0.62,
    shines: true,
    cut: fan(x, y - 40, 34),
    lead: 4,
  })
  cut(limb([x, at(10), x - 14, at(9), x + 6, y], [11, 9, 8]), brass)
  cut(ellipse(x, at(9.88), 74, 17, 22), {
    ...brass,
    cut: fan(x, at(9.88), 8),
  })
  cut(
    [
      x - 168,
      y + 20,
      x - 140,
      y - 44,
      x - 76,
      y - 88,
      x + 76,
      y - 88,
      x + 140,
      y - 44,
      x + 168,
      y + 20,
    ],
    {
      colors: ["#3fae74", "#54c084", "#319a68", "#68cc90"],
      light: 0.82,
      unlit: 0.78,
      shines: true,
      cut: fan(x, y - 190, 40, [150]),
      inner: 3.4,
      lead: 7,
    },
  )
  cut(ellipse(x, y - 96, 20, 15, 14), brass)
}

/** Shelves of files go up on both sides, and lean on each other. */
const files = (cut: Cutter, from: number, to: number, floor: number) => {
  const colors = ["#3f5478", "#5a4676", "#6c4258", "#3c6468", "#7a5a48"]
  board(cut, from - 0.1, floor, to - from + 0.2, 0.28)
  let x = at(from) + 6
  const shelf = Math.round(floor)
  for (let i = 0; x < at(to) - 44; i += 1) {
    const wide = 26 + ((i * 7 + shelf * 3) % 4) * 7
    const high = 106 + ((i * 5 + shelf) % 5) * 13
    const lean = i % 6 === 4 ? 20 : 0
    cut(
      [
        x + lean,
        at(floor) - high,
        x + lean + wide,
        at(floor) - high,
        x + wide,
        at(floor),
        x,
        at(floor),
      ],
      {
        colors: [colors[(i * 3 + shelf) % colors.length]],
        light: 0.36,
        unlit: 0.66,
        cut: (_, y) => Math.floor((y - at(floor)) / 44),
        lead: 4,
      },
    )
    x += wide + lean + 4
  }
}

export const fineDesk: Character = {
  hues: {
    wall: ["#22403e", "#26483e", "#203a46", "#2c4a3c"],
    column: ["#4c6a50", "#56704c"],
    niche: ["#33594e", "#3a6650"],
    deep: ["#182e30", "#1c3430"],
  },
  stone: ["#30243e", "#382844", "#2a2440", "#402c42"],
  window: null,
  windowsAt: [],
  shine: { x: LAMP.x, y: LAMP.y },
  sun: { x: LAMP.x, y: -200 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  back(cut) {
    // The wall behind is papered in stripes, over boards.
    cut(box(0, 0, at(32), at(12)), {
      colors: ["#1e3c3c", "#22443c", "#1c3642"],
      light: 0.32,
      unlit: 0.66,
      cut: strips(0, 92),
      inner: 2.2,
    })
    for (const [from, to] of [
      [1.6, 8.4],
      [23.6, 30.6],
    ]) {
      files(cut, from, to, 6.4)
      files(cut, from - 0.4, to + 0.3, 9.6)
    }
    // The cabinet on the desk
    board(cut, 9.7, 4.2, 12.8, 5.9, 0.36)
    cut(
      [at(9.4), at(4.4), at(11), at(3.8), at(21), at(3.8), at(22.8), at(4.4)],
      { colors: WOOD, light: 0.46, unlit: 0.75, cut: strips(0, 90), lead: 6 },
    )
    pigeonholes(cut)
    cut(box(at(11.8), at(6.1), at(8.5), at(3.9)), {
      colors: FELT,
      light: 0.36,
      unlit: 0.66,
      cut: shards(76, 5),
      lead: 5,
    })
    lamp(cut)
    // The desk: a thick top on two legs, and a way through between them
    pedestal(cut, 5.7)
    pedestal(cut, 20.7)
    // The way under it: a basket full of reminders
    cut(
      [
        at(14.2),
        at(13.6),
        at(17.8),
        at(13.6),
        at(17.3),
        at(16),
        at(14.7),
        at(16),
      ],
      {
        colors: ["#6a4c3a", "#5c4236", "#745640"],
        light: 0.42,
        unlit: 0.7,
        cut: bricks(34, 26, 3),
        lead: 5,
      },
    )
    for (const [x, y, turn] of [
      [14.9, 13.2, 0.3],
      [16, 12.9, -0.2],
      [17, 13.2, 0.5],
    ]) {
      const [c, s] = [Math.cos(turn) * 36, Math.sin(turn) * 36]
      cut(
        [
          at(x) - c,
          at(y) - s,
          at(x) + s,
          at(y) - c,
          at(x) + c,
          at(y) + s,
          at(x) - s,
          at(y) + c,
        ],
        {
          colors: PAPER,
          light: 0.5,
          unlit: 0.6,
          lead: 4,
        },
      )
    }
    // A chair to climb on, on the left, and a pile of ledgers on the right
    board(cut, 3.1, 13.2, 0.4, 2.8)
    board(cut, 6.5, 13.2, 0.4, 2.8)
    for (const [i, color] of [
      "#7a4a5c",
      "#466484",
      "#5c7a5a",
      "#7c5a44",
    ].entries()) {
      cut(box(at(26) + (i % 2) * 12, at(15.32) - i * 41, at(2.9), 36), {
        colors: [color],
        light: 0.46,
        unlit: 0.72,
        cut: (x) => (x < at(28.4) ? 0 : 1),
        lead: 5,
      })
    }
    for (const [i, color] of [
      "#5a4a7c",
      "#7c5a44",
      "#44707c",
      "#74485e",
    ].entries()) {
      cut(box(at(23) + (i % 3) * 14 - 8, at(9.3) - i * 41, at(4.8), 38), {
        colors: [color],
        light: 0.46,
        unlit: 0.72,
        cut: (x) => (x < at(27) ? 0 : 1),
        lead: 5,
      })
    }
  },
  holds(cut) {
    // The ledgers on top of each pile. One is an atlas, and far too large for it.
    ledge(cut, [19, 28, 7], { colors: ["#a87088", "#b47c92"] })
    ledge(cut, [26, 29, 13], { colors: ["#b08868", "#bc9474"] })
  },
}
