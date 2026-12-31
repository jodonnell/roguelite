import { bricks, fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, glow, range, slab, upright } from "./tools"

const FRAME = ["#8a7048", "#967a50", "#7c6440"]
const ROD = ["#a08c5c"]
const BEADS = [
  ["#3f8f86", "#4a9c92"],
  ["#c89a3e", "#d4a84c"],
  ["#5a7cb8", "#6688c4"],
]
/** Both frames, from post to post. Whoever built the second one didn't trust the first. */
const FRAMES = [
  [4.5, 24.2],
  [37.5, 57.2],
] as const

/** Sums that were done long ago. They stay as they came out. */
const oldRow = (
  cut: Cutter,
  [from, to]: readonly [number, number],
  y: number,
  seed: number,
) => {
  beam(cut, [from, y, to, y], 4, { colors: ROD, light: 0.42, lead: 3 })
  const left = 3 + ((seed * 5) % 6)
  for (const i of range(0, 11)) {
    const x = i < left ? from + 1.1 + i * 0.86 : to - 1.1 - (11 - i) * 0.86
    cut(ellipse(at(x), at(y), 23, 31, 14), {
      colors: BEADS[(seed + Math.floor(i / 4)) % 3],
      light: 0.54,
      cut: fan(at(x), at(y), 5),
      lead: 4,
    })
  }
}
/** Four strokes and one across, as far as an arm gets. */
const strokes = (cut: Cutter, x: number, y: number) => {
  const chalk = { colors: ["#f0ecd0"], light: 0.66, lead: 1.6 }
  for (const i of range(0, 3))
    beam(cut, [x + i * 0.32, y, x + i * 0.32 + 0.05, y + 1], 2.6, chalk)
  beam(cut, [x - 0.2, y + 0.75, x + 1.2, y + 0.2], 2.6, chalk)
}

export const countingRoom: Character = {
  hues: {
    wall: ["#3c4a34", "#44543a", "#34422e"],
    column: ["#867a54", "#92865e"],
    niche: ["#566448", "#606e50"],
    deep: ["#242e20", "#2a3426"],
  },
  stone: ["#3c4632", "#444e38", "#343e2c", "#4c5640"],
  window: null,
  windowsAt: [{ x: 31, y: 12.7 }],
  shine: { x: at(31), y: at(7) },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  boards: ["#c0a064", "#cbab70", "#b4945a"],
  back(cut) {
    slab(cut, [1, 0, 63, 17], {
      colors: ["#42523a", "#4a5c42", "#3a4a34", "#526448"],
      light: glow(31, 7, 22, 0.24, 0.46),
      unlit: 0.62,
      cut: bricks(170, 90, 4),
      inner: 2.4,
    })
    for (const [f, [from, to]] of FRAMES.entries()) {
      for (const [i, y] of [2.2, 3.6, 5, 6.4, 12.2, 13.8].entries())
        oldRow(cut, [from, to], y, i * 2 + f)
      for (const x of [from - 0.5, to + 0.5]) {
        slab(cut, [x - 0.45, 0.6, x + 0.45, 16], {
          colors: FRAME,
          light: 0.48,
          cut: strips(Math.PI / 2, 130),
        })
      }
      slab(cut, [from - 1.2, 0.5, to + 1.2, 1.3], {
        colors: FRAME,
        light: 0.5,
        cut: upright(150),
      })
      slab(cut, [from - 1.4, 15, to + 1.4, 16], {
        colors: FRAME,
        light: 0.44,
        cut: upright(150),
      })
    }
    for (const [x, y] of [
      [27, 3],
      [29, 3],
      [31, 3],
      [33, 3],
      [27, 5],
      [29, 5],
      [31, 5],
      [59.6, 9.6],
      [61.2, 9.6],
      [59.6, 11.4],
      [1.6, 5],
      [1.6, 7],
    ])
      strokes(cut, x, y)
    // And the one that was left over, on a nail of its own
    beam(cut, [33.2, 5, 33.2, 5.6], 2, { colors: ROD, lead: 2 })
    cut(ellipse(at(33.2), at(6), 25, 25, 16), {
      colors: ["#e0b450"],
      light: 0.6,
      cut: fan(at(33.2), at(6), 6),
    })
  },
}
