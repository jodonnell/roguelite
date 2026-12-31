import { scatter } from "../noise"
import { bricks, fan, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells } from "./joinery"

const HEARTH = { x: at(15.5), y: at(10.6) }
const WOOD = { colors: ["#8a5c48", "#7c5042", "#98684e"], light: 0.5 }
const CHAIRS = [
  "#5c84a8",
  "#a87848",
  "#5c9484",
  "#a06888",
  "#7c68a8",
  "#a89450",
]

/** A chair with a high back. No two of them are from the same set. */
const chair = (cut: Cutter, x: number, i: number) => {
  const high = 2.1 + scatter(i, 4) * 0.8
  const color = { colors: [CHAIRS[i % CHAIRS.length]], light: 0.5, lead: 4.6 }
  const top = 13 - 1 - high
  cut(
    i % 2
      ? arch(at(x), at(12.2), at(1.5), at(high))
      : cells([x - 0.7, top, x, top - 0.3, x + 0.7, top, x + 0.62, 12.2, x - 0.62, 12.2]), // prettier-ignore
    { ...color, cut: strips(0, 24), inner: 2.4 },
  )
  for (const by of [-0.6, 0.42]) {
    cut(box(at(x + by), at(12.1), at(0.18), at(0.9)), color)
  }
}

const pans = (cut: Cutter, from: number, count: number) => {
  for (let i = 0; i < count; i += 1) {
    const x = at(from + i * 1.35)
    const wide = 24 + scatter(i, from) * 16
    const y = at(6.9) + 60 + scatter(i, 3) * 30
    cut(limb([x, at(6.7), x, y - wide], [3.4, 3.4]), {
      colors: ["#8a6a58"],
      light: 0.46,
      lead: 3,
    })
    cut(ellipse(x, y, wide, wide, 20), {
      colors: ["#b87848", "#a86c42", "#c88a54"],
      light: 0.56,
      cut: fan(x, y, 5, [wide * 0.6]),
      lead: 4,
      inner: 1.6,
    })
  }
}

/** The kitchen that all of this began in. */
export const laidTable: Character = {
  hues: {
    wall: ["#5a3a48", "#64424e", "#4e3242", "#6e4c54"],
    column: ["#84605c", "#8c6862"],
    niche: ["#46304c", "#4e3752"],
    deep: ["#302038", "#38263e"],
  },
  stone: ["#4e3850", "#58405a", "#443048", "#604a60"],
  window: null,
  shine: HEARTH,
  sun: { x: HEARTH.x, y: 0 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  back(cut) {
    cut(box(0, at(2), at(32), at(12)), {
      colors: ["#5e3e4a", "#684650", "#523544", "#725056"],
      light: (x, y) =>
        0.43 +
        0.28 *
          Math.exp(-((x - HEARTH.x) ** 2 / 420000 + (y - at(9)) ** 2 / 160000)),
      unlit: 0.62,
      cut: bricks(110, 52, 5),
      inner: 2.2,
    })
    // The hearth, with a fire that has waited for a long time
    cut(cells([11.6, 13, 12, 7.6, 13.2, 6.6, 14, 3, 17, 3, 17.8, 6.6, 19, 7.6, 19.4, 13]), {
      colors: ["#94705e", "#86645a", "#a07c66"],
      light: 0.5,
      unlit: 0.66,
      cut: bricks(84, 50, 8),
      lead: 6,
      inner: 2.4,
    }) // prettier-ignore
    cut(arch(HEARTH.x, at(13), at(5.4), at(4.8)), {
      colors: ["#ff9c4a", "#ffc05e", "#ffd88a", "#f08650"],
      light: 0.95,
      unlit: 0.5,
      cut: fan(HEARTH.x, at(12.6), 15, [80, 160, 230]),
      shines: true,
      lead: 6,
    })
    board(cut, [11.3, 7.5, 8.4, 0.42], { ...WOOD, light: 0.58 })
    for (const [x, high, color] of [
      [12, 34, "#5c84a8"],
      [12.9, 24, "#b8a050"],
      [17.4, 30, "#8a70b0"],
      [18.5, 40, "#5c9484"],
    ] as const) {
      cut(box(at(x), at(7.5) - high, 34, high), {
        colors: [color],
        light: 0.54,
        lead: 4,
      })
    }
    // Six o'clock
    cut(ellipse(HEARTH.x, at(5.1), 50, 50, 28), {
      colors: ["#ffe8b8", "#ffdca0"],
      light: 0.8,
      cut: fan(HEARTH.x, at(5.1), 12),
      lead: 5,
      inner: 1.6,
    })
    for (const y of [4.55, 5.65]) {
      cut(limb([HEARTH.x, at(5.1), HEARTH.x, at(y)], [4, 2.6]), {
        colors: ["#3a2440"],
        light: 0.3,
        lead: 1.6,
      })
    }
    for (const [from, to] of [
      [5, 10.8],
      [20.2, 27],
    ]) {
      beam(cut, [from, 6.6, to, 6.6], 0.2, WOOD)
    }
    pans(cut, 5.8, 4)
    pans(cut, 21.2, 4)
    ;[7.5, 10.5, 13.5, 16.5, 19.5, 22.5].forEach((x, i) => chair(cut, x, i))
    // And one more, that is nobody's yet
    chair(cut, 25.9, 5)
  },
}
