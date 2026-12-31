import { bricks, fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const GILT = ["#a8803c", "#987234", "#b88e48"]
const DARK = "#231c48"
const Y = 330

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
    x: 860,
    back: ["#4a5aa0", "#42529a"],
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
    x: 1090,
    back: ["#3f8078", "#38756e"],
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
    back: ["#6a4a90", "#604286"],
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

/** A hall with the portraits of all who were ever let in. */
export const longWelcome: Character = {
  hues: {
    wall: ["#3c4a92", "#44529c", "#364488", "#4c5aa4"],
    column: ["#7a62a8", "#6e589e", "#846cb0"],
    niche: ["#4a5aa4", "#5464ac"],
    deep: ["#2c3570", "#323c78"],
  },
  stone: ["#40346c", "#4a3c78", "#3a2f64", "#524482"],
  window: null,
  hasNave: false,
  hasRoses: false,
  shine: { x: 1090, y: 330 },
  sun: { x: 1090, y: -560 },
  back(cut) {
    cut(box(60, 60, 1800, 900), {
      colors: ["#2f3a7c", "#354084", "#3b468c", "#2b3676"],
      light: 0.42,
      unlit: 0.62,
      cut: shards(118, 12),
      inner: 2.2,
    })
    cut(box(60, 700, 1800, 260), {
      colors: ["#4a3a78", "#54427e", "#44366e"],
      light: 0.38,
      unlit: 0.62,
      cut: bricks(140, 260, 2),
      inner: 2.6,
    })
    cut(box(60, 688, 1800, 20), {
      colors: GILT,
      light: 0.44,
      cut: strips(0, 130),
      lead: 5,
    })
    for (const { x, back, draw } of GUESTS) {
      cut(limb([x - 50, Y - 118, x, Y - 186, x + 50, Y - 118], [3]), {
        colors: GILT,
        light: 0.5,
        lead: 3,
      })
      cut(ellipse(x, Y, 108, 132, 36), {
        colors: GILT,
        light: 0.54,
        cut: fan(x, Y, 22),
        lead: 6,
      })
      cut(ellipse(x, Y, 88, 112, 34), {
        colors: back,
        light: 0.6,
        unlit: 0.5,
        cut: fan(x, Y + 40, 9),
        lead: 5,
        shines: true,
      })
      draw(cut, x)
      cut(box(x - 46, Y + 126, 92, 30), {
        colors: GILT,
        light: 0.56,
        lead: 5,
      })
    }
  },
}
