import { bricks, fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab, upright } from "./tools"

const FRAME = ["#8a7048", "#967a50", "#7c6440"]
const ROD = ["#a08c5c"]
const BEADS = [
  ["#3f8f86", "#4a9c92"],
  ["#c89a3e", "#d4a84c"],
  ["#5a7cb8", "#6688c4"],
]
/** Where the sum hangs that won't come out. */
const OVER = { x: 30.9, y: 6, r: 3.9 }
const TENTHS = [
  ["#ffc45a", "#ffd278"],
  ["#4cc4b4", "#68d4c0"],
  ["#f09a6a", "#f6ae80"],
  ["#7a9cf0", "#92b0f6"],
  ["#c48ae0", "#d2a0ea"],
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
  const left = 2 + ((seed * 5) % 5)
  for (const i of range(0, 7)) {
    const x = i < left ? from + 1.3 + i * 1.24 : to - 1.3 - (7 - i) * 1.24
    cut(ellipse(at(x), at(y), 33, 44, 18), {
      colors: BEADS[seed % 3],
      light: 0.5,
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
  shine: { x: at(OVER.x), y: at(OVER.y) },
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
      for (const [i, y] of [2.7, 5.2, 12.9].entries())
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
      [59.6, 9.6],
      [61.2, 9.6],
      [59.6, 11.4],
      [1.6, 5],
      [1.6, 7],
    ])
      strokes(cut, x, y)
    // And the one that was left over, every time. By now it is rather large.
    const [x, y] = [at(OVER.x), at(OVER.y)]
    beam(cut, [OVER.x, 0.8, OVER.x, OVER.y - OVER.r], 6, { colors: ROD })
    cut(ellipse(x, y, at(OVER.r + 0.5), at(OVER.r + 0.5), 48), {
      colors: FRAME,
      light: 0.54,
      cut: fan(x, y, 30),
      lead: 6,
    })
    // Ten tenths, and no two next to each other alike
    for (const i of range(0, 9)) {
      const turns = range(0, 4).map((n) => ((i + n / 4) / 10) * Math.PI * 2)
      const edge = (far: number, all: readonly number[]) =>
        all.flatMap((way) => [
          OVER.x + Math.sin(way) * far,
          OVER.y - Math.cos(way) * far,
        ])
      cut(cells(...edge(OVER.r, turns), ...edge(1.3, turns.toReversed())), {
        colors: TENTHS[i % TENTHS.length],
        light: 0.76,
        unlit: 0.38,
        shines: true,
        cut: fan(x, y, 20, [at(2.6)]),
        lead: 5,
        inner: 2.8,
      })
    }
    cut(ellipse(x, y, at(1.3), at(1.3), 28), {
      colors: ["#ffdc8c", "#ffe8b0"],
      light: 0.96,
      unlit: 0.4,
      shines: true,
      cut: fan(x, y, 8),
      lead: 5,
    })
  },
}
