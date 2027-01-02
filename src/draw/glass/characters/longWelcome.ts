import { bricks, fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const GILT = ["#c89440", "#b88638", "#d8a450"]
const WALL = ["#1a7a62", "#22866c", "#146c56", "#2a9276"]
const DARK = "#231c48"
const Y = 330
/** So many times as large as they were painted, as nobody was to be overlooked. */
const LARGER = 1.9
const HANGS_AT = 372

type Guest = Readonly<{
  x: number
  back: string[]
  draw: (cut: Cutter, x: number) => void
}>
const eyes = (cut: Cutter, x: number, y: number, apart = 13) => {
  for (const side of [-1, 1]) {
    cut(ellipse(x + side * apart, y, 8, 9, 12), {
      colors: ["#fff2d0"],
      light: 0.7,
      lead: 3,
    })
    cut(ellipse(x + side * apart + 2, y + 1, 3, 4, 8), {
      colors: [DARK],
      light: 0.2,
      lead: 1,
    })
  }
}
/** Who has been introduced to the doorman before. */
const GUESTS: readonly Guest[] = [
  {
    // An egg of rank
    x: 400,
    back: ["#4a68d8", "#3e5cc8"],
    draw(cut, x) {
      cut(ellipse(x, Y + 20, 46, 60, 26), {
        colors: ["#e8d8b8", "#dccaa6"],
        light: 0.62,
        cut: shards(54, 3),
        lead: 5,
      })
      cut(
        [
          x - 34,
          Y - 26,
          x - 40,
          Y - 66,
          x - 17,
          Y - 48,
          x,
          Y - 74,
          x + 17,
          Y - 48,
          x + 40,
          Y - 66,
          x + 34,
          Y - 26,
        ],
        { colors: ["#e8b04a"], light: 0.66, cut: strips(0, 24), lead: 5 },
      )
      eyes(cut, x, Y + 12)
    },
  },
  {
    // A teapot from an old house
    x: 860,
    back: ["#f0a040", "#e49238"],
    draw(cut, x) {
      cut(limb([x + 36, Y + 34, x + 74, Y + 14, x + 80, Y - 22], [15, 10, 7]), {
        colors: ["#8a6cc4"],
        light: 0.6,
        lead: 5,
      })
      cut(ellipse(x - 6, Y + 26, 56, 50, 26), {
        colors: ["#9a7cd0", "#8a6cc4"],
        light: 0.62,
        cut: strips(0, 30),
        lead: 5,
      })
      cut(ellipse(x - 6, Y - 24, 32, 13, 18), {
        colors: ["#e8b04a"],
        light: 0.62,
        lead: 5,
      })
      cut(ellipse(x - 6, Y - 42, 10, 10, 12), {
        colors: ["#e8b04a"],
        light: 0.66,
        lead: 4,
      })
      eyes(cut, x - 2, Y + 16)
    },
  },
  {
    // A snail, who is still arriving
    x: 1320,
    back: ["#b04ca8", "#a0429a"],
    draw(cut, x) {
      cut(
        limb(
          [x - 66, Y + 66, x + 10, Y + 66, x + 52, Y + 48, x + 58, Y + 2],
          [8, 17, 16, 14],
        ),
        { colors: ["#c8b088", "#bca47c"], light: 0.6, isSoft: true, lead: 5 },
      )
      cut(ellipse(x - 16, Y + 14, 48, 48, 26), {
        colors: ["#4f9ab0", "#458ca4", "#5aa8bc"],
        light: 0.62,
        cut: fan(x - 16, Y + 14, 7, [15, 32]),
        lead: 5,
      })
      for (const side of [-1, 1]) {
        cut(limb([x + 58 + side * 5, Y, x + 58 + side * 14, Y - 32], [3, 3]), {
          colors: ["#c8b088"],
          light: 0.6,
          lead: 3,
        })
        cut(ellipse(x + 58 + side * 15, Y - 38, 8, 8, 10), {
          colors: ["#fff2d0"],
          light: 0.7,
          lead: 3,
        })
      }
    },
  },
]

/** Cuts around a place as if it were larger there. */
const enlarged =
  (cut: Cutter, x: number): Cutter =>
  (points, { cut: how, ...glass }) =>
    cut(
      points.map((value, i) =>
        i % 2 ? HANGS_AT + (value - Y) * LARGER : x + (value - x) * LARGER,
      ),
      {
        ...glass,
        ...(how && {
          cut: (px, py) =>
            how(x + (px - x) / LARGER, Y + (py - HANGS_AT) / LARGER),
        }),
      },
    )

/** A diamond pattern, as on paper that was dear. */
const damask = (x: number, y: number) =>
  Math.floor((x + y * 1.3) / 120) * 57 + Math.floor((x - y * 1.3) / 120) + 4000

/** A hall with the portraits of all who were ever let in. */
export const longWelcome: Character = {
  hues: {
    wall: WALL,
    column: ["#3c9a80", "#48a68a"],
    niche: ["#1e705c", "#267a64"],
    deep: ["#103c34", "#16463c"],
  },
  stone: ["#3a4a5c", "#445668", "#324050", "#4e6074"],
  window: null,
  windowsAt: [],
  hasNave: false,
  hasRoses: false,
  shine: { x: 860, y: HANGS_AT },
  sun: { x: 860, y: -560 },
  back(cut) {
    cut(box(60, 60, 1800, 900), {
      colors: WALL,
      light: 0.44,
      unlit: 0.62,
      cut: damask,
      inner: 2,
    })
    cut(box(60, 700, 1800, 260), {
      colors: ["#6a3c54", "#764660", "#5e344a"],
      light: 0.38,
      unlit: 0.62,
      cut: bricks(140, 260, 2),
      inner: 2.6,
    })
    for (const { x, back, draw } of GUESTS) {
      const larger = enlarged(cut, x)
      larger(ellipse(x, Y, 108, 132, 36), {
        colors: GILT,
        light: 0.56,
        cut: fan(x, Y, 22),
        lead: 6,
      })
      larger(ellipse(x, Y, 92, 116, 34), {
        colors: back,
        light: 0.78,
        unlit: 0.36,
        cut: fan(x, Y + 40, 11),
        lead: 5,
        shines: true,
      })
      draw(larger, x)
    }
  },
}
