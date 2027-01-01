import { fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const OAK = ["#7c5c56", "#886660", "#70524e"]
const IRON = ["#5c566e", "#686078", "#524c64"]
const BRASS = ["#b08a50", "#c09a5c"]
const CLOTH = [
  ["#c8688c", "#d47898"],
  ["#4a8cb0", "#589aba"],
  ["#d8b080", "#e2bc8c"],
]
const DIAL = { x: 16, y: 9 }

/** A shirt on its hanger, pressed so well that it stands by itself. */
const shirt = (cut: Cutter, x: number, y: number, which: number) => {
  beam(cut, [x, y - 1, x, y], 3, { colors: IRON, lead: 3 })
  cut(
    cells(
      ...[
        [-0.3, 0],
        [-1.5, 0.6],
        [-1.7, 2.4],
        [-1.1, 2.5],
        [-0.9, 1.5],
        [-0.95, 3.6],
        [0.95, 3.6],
        [0.9, 1.5],
        [1.1, 2.5],
        [1.7, 2.4],
        [1.5, 0.6],
        [0.3, 0],
      ].flatMap(([u, v]) => [x + u * 0.9, y + v]),
    ),
    {
      colors: CLOTH[which % CLOTH.length],
      light: 0.6,
      unlit: 0.5,
      shines: true,
      cut: (px) => (px < at(x) ? 0 : 1),
      lead: 5,
    },
  )
  for (const row of [0.9, 1.7, 2.5]) {
    cut(ellipse(at(x), at(y + row), 4, 4, 8), { colors: BRASS, lead: 2 })
  }
}

/** The scales that did it before the board: they only ever told the truth. */
const dial = (cut: Cutter) => {
  const [x, y] = [at(DIAL.x), at(DIAL.y)]
  slab(cut, [15.3, 11, 16.7, 16], { colors: IRON, cut: upright(28) })
  cut(ellipse(x, y, at(3), at(3), 40), {
    colors: BRASS,
    light: 0.46,
    cut: fan(x, y, 20),
    lead: 6,
  })
  cut(ellipse(x, y, at(2.55), at(2.55), 40), {
    colors: ["#f0c088", "#f4cc98", "#e8b080"],
    light: (px, py) => (Math.hypot(px - x, py - y) < at(1.6) ? 0.78 : 0.6),
    unlit: 0.46,
    shines: true,
    cut: fan(x, y, 12, [at(1.6)]),
    lead: 5,
  })
  for (const i of range(0, 11)) {
    const turn = (i / 12) * Math.PI * 2
    const [u, v] = [Math.cos(turn), Math.sin(turn)]
    beam(
      cut,
      [DIAL.x + u * 2, DIAL.y + v * 2, DIAL.x + u * 2.35, DIAL.y + v * 2.35],
      4,
      { colors: IRON, light: 0.3, lead: 2 },
    )
  }
  beam(cut, [DIAL.x, DIAL.y, DIAL.x + 1.7, DIAL.y + 1], [7, 2], {
    colors: ["#3a2c48"],
    light: 0.3,
    lead: 3,
  })
}

export const ironingDay: Character = {
  hues: {
    wall: ["#5a4458", "#644c60", "#503e52", "#6a5264"],
    column: ["#8a6c80", "#967688"],
    niche: ["#6c5468", "#785e70"],
    deep: ["#3c2e40", "#443448"],
  },
  stone: ["#4a3a4c", "#544254", "#403244", "#5c485a"],
  window: null,
  windowsAt: [{ x: 26, y: 7.6 }],
  shine: { x: at(16), y: at(4) },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [1, 0, 31, 17], {
      colors: ["#744a6c", "#805472", "#684264", "#8a5c74"],
      light: glow(16, 9, 11, 0.26, 0.58),
      unlit: 0.62,
      cut: strips(0, 96),
      inner: 2.4,
    })
    // The roof is held up by one frame, as if it were a ship turned over.
    for (const side of [-1, 1]) {
      const x = (far: number) => 16 + side * far
      beam(cut, [x(15), 6.3, x(5.4), 1.4], 15, {
        colors: OAK,
        cut: strips(0.4 * side, 130),
      })
      beam(cut, [x(12), 5, x(12), 16], 12, { colors: OAK })
      // On the right it would cross the window.
      if (side < 0)
        beam(cut, [x(12), 9, x(9), 5.5], 8, { colors: OAK, light: 0.42 })
    }
    slab(cut, [2, 5.2, 30, 5.7], { colors: OAK, cut: upright(150) })
    for (const [i, x] of [4.2, 8.2].entries()) shirt(cut, x, 11.9, i)
    beam(cut, [1, 10.95, 10.4, 10.95], 5, { colors: IRON })
    dial(cut)
    // The smallest of the irons, left on top of the press
    cut(cells(27.4, 10, 27.5, 9.4, 28.3, 9, 29.3, 9.2, 29.6, 10), {
      colors: ["#8ab4d0"],
      light: 0.6,
      unlit: 0.26,
      shines: true,
    })
  },
  front(cut) {
    // The linen press: three rows of drawers, which nobody has shut all at once.
    for (const [row, y] of [10.5, 12.35, 14.2].entries()) {
      for (const [column, x] of [24.25, 27.7].entries()) {
        slab(cut, [x, y, x + 3.2, y + 1.6], {
          colors: OAK,
          light: 0.34,
          unlit: 0.5,
          cut: level(38),
        })
        if (row + column === 1) {
          slab(cut, [x + 0.3, y, x + 2.9, y + 0.3], {
            colors: CLOTH[row],
            light: 0.44,
            lead: 3,
          })
        }
        cut(ellipse(at(x + 1.6), at(y + 0.8), 11, 11, 12), {
          colors: BRASS,
          light: 0.44,
          lead: 3,
        })
      }
    }
  },
}
