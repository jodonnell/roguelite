import { bricks, fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const WALL = ["#8a5a5e", "#7c5058", "#966468", "#805460"]
const WOOD = ["#a8745a", "#966650", "#b88264"]
const BRASS = ["#c89448", "#b4823e", "#d8a456"]
const COPPER = ["#a86a4c", "#965c44", "#b87a58"]
const FACE = ["#f6ecc4", "#efe0ac", "#faf2d4", "#ecd8a0"]
const BLUE = ["#3a5a9c", "#4a6cb0"]
const DARK = ["#3a2848", "#443054"]
const MIDDLE = 960
/** The dial, which `towerClock` puts its hand on. */
const DIAL = { y: 510, wide: 452 }

/** A wheel with teeth, spokes and a hole in it. */
const wheel = (
  cut: Cutter,
  x: number,
  y: number,
  wide: number,
  teeth: number,
  colors = BRASS,
  light = 0.5,
) => {
  const rim: number[] = []
  for (let i = 0; i < teeth; i += 1) {
    for (const [at, far] of [
      [0.05, 1],
      [0.18, 1.13],
      [0.5, 1.13],
      [0.63, 1],
    ]) {
      const turn = ((i + at) / teeth) * Math.PI * 2 + wide
      rim.push(x + Math.cos(turn) * wide * far, y + Math.sin(turn) * wide * far)
    }
  }
  const look = { colors, light, unlit: 0.64 }
  cut(rim, { ...look, cut: fan(x, y, teeth), lead: 6 })
  cut(ellipse(x, y, wide * 0.74, wide * 0.74, 36), {
    colors: DARK,
    light: 0.38,
    cut: fan(x, y, 5),
    inner: 2,
  })
  for (let i = 0; i < 5; i += 1) {
    const turn = i * Math.PI * 0.4 + wide
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
    cut(
      limb(
        [x, y, x + cos * wide * 0.8, y + sin * wide * 0.8],
        [wide * 0.11, wide * 0.07],
      ),
      { ...look, cut: strips(turn, wide * 0.4), lead: 5 },
    )
  }
  cut(ellipse(x, y, wide * 0.2, wide * 0.2, 18), {
    ...look,
    light: light + 0.08,
    cut: fan(x, y, 5),
    lead: 5,
  })
}

/** Where one climbs: the row and the columns, and the wheel that holds it. */
const STEPS = [
  [49, 1, 5, 0],
  [46, 2, 8, 96],
  [43, 1, 6, 0],
  [40, 3, 9, 110],
  [37, 1, 7, 0],
  [49, 27, 31, 0],
  [46, 24, 30, 96],
  [43, 26, 31, 0],
  [40, 23, 29, 110],
  [37, 25, 31, 0],
  [31, 20, 26, 78],
  [28, 13, 19, 128],
  [25, 6, 12, 132],
  [22, 13, 19, 120],
  [19, 20, 26, 126],
] as const

/** A clock tower: its works, and at the top the back of its dial. */
export const pendulumLoft: Character = {
  hues: {
    wall: WALL,
    column: WOOD,
    niche: ["#4a3458", "#543c62"],
    deep: DARK,
  },
  stone: ["#6c4656", "#603e50", "#785060", "#664454"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  hasSlabs: false,
  shine: { x: MIDDLE, y: DIAL.y },
  sun: { x: 560, y: -420 },
  back(cut) {
    cut(box(60, 60, 1800, 3060), {
      colors: WALL,
      light: 0.38,
      unlit: 0.6,
      cut: bricks(196, 96, 4),
      inner: 2.2,
    })
    // Posts and crossed beams of the tower
    const timber = { colors: WOOD, light: 0.46, unlit: 0.62 }
    for (const [top, bottom] of [
      [1080, 2040],
      [2160, 3120],
    ]) {
      for (const [from, to] of [
        [240, 1680],
        [1680, 240],
      ]) {
        cut(limb([from, bottom, to, top], [21, 21]), {
          ...timber,
          cut: strips(0.6, 128),
          lead: 6,
        })
      }
    }
    for (const x of [200, 1690]) {
      cut(box(x, 60, 34, 3060), {
        ...timber,
        cut: strips(Math.PI / 2, 170),
      })
    }
    // Great wheels, one driving the next
    wheel(cut, 1340, 1290, 226, 26)
    wheel(cut, 610, 1330, 176, 20, COPPER)
    wheel(cut, 1130, 1680, 206, 24, COPPER)
    wheel(cut, 480, 1790, 236, 28)
    wheel(cut, 1530, 1770, 150, 18)
    // The dial from behind, with the day in it
    cut(ellipse(MIDDLE, DIAL.y, DIAL.wide, DIAL.wide, 72), {
      colors: BRASS,
      light: 0.58,
      cut: fan(MIDDLE, DIAL.y, 36),
      lead: 9,
    })
    cut(ellipse(MIDDLE, DIAL.y, DIAL.wide - 42, DIAL.wide - 42, 72), {
      colors: FACE,
      light: 0.8,
      unlit: 0.46,
      cut: fan(MIDDLE, DIAL.y, 24, [112, 244, 330]),
      shines: true,
      lead: 7,
    })
    for (let hour = 0; hour < 12; hour += 1) {
      const turn = (hour / 12) * Math.PI * 2
      const [sin, cos] = [Math.sin(turn), -Math.cos(turn)]
      const wide = hour % 3 ? 12 : 21
      cut(
        limb(
          [
            MIDDLE + sin * 330,
            DIAL.y + cos * 330,
            MIDDLE + sin * 398,
            DIAL.y + cos * 398,
          ],
          [wide * 0.6, wide],
        ),
        { colors: BLUE, light: 0.56, unlit: 0.6, lead: 5 },
      )
    }
    cut(ellipse(MIDDLE, DIAL.y, 112, 112, 36), {
      colors: BRASS,
      light: 0.6,
      cut: fan(MIDDLE, DIAL.y, 12, [66]),
    })
  },
  front(cut) {
    const timber = { colors: WOOD, light: 0.6, unlit: 0.7 }
    for (const [row, from, to, wide] of STEPS) {
      const [left, right, y] = [from * 60, to * 60, row * 60]
      const middle = (left + right) / 2
      if (wide > 0) {
        const colors = row % 2 ? COPPER : BRASS
        // Each wheel turns on an arm from the wall, or from the beam next to it.
        const wall =
          middle < MIDDLE ? (row < 35 ? 180 : 60) : row < 35 ? 1740 : 1860
        const hub = y + 34 + wide * 1.13
        const isInner = row === 28 || row === 22
        if (!isInner) {
          cut(limb([wall, hub + 40, middle, hub], [15, 11]), {
            ...timber,
            cut: strips(0, 88),
          })
        } else {
          cut(limb([180, hub, 1740, hub], [13, 13]), {
            ...timber,
            cut: strips(0, 120),
          })
        }
        wheel(cut, middle, hub, wide, Math.round(wide / 8), colors, 0.58)
      } else {
        const wall = middle < MIDDLE ? 60 : 1860
        const end = middle < MIDDLE ? right - 40 : left + 40
        cut(limb([wall, y + 130, end, y + 24], [14, 11]), {
          ...timber,
          cut: strips(0.4, 74),
        })
      }
      cut(box(left, y + 16, right - left, 15), {
        ...timber,
        cut: strips(0, 60),
      })
    }
    // The beam that the weights hang from
    cut(box(180, 2056, 600, 36), { ...timber, cut: strips(0, 118), lead: 7 })
    cut(box(1140, 2056, 600, 36), { ...timber, cut: strips(0, 118), lead: 7 })
    for (const [from, to] of [
      [60, 330],
      [1860, 1590],
    ]) {
      cut(limb([from, 2290, to, 2086], [20, 17]), {
        ...timber,
        cut: strips(0.6, 84),
      })
    }
    // Shelves of the loft, where the clockmaker had lunch
    for (const [row, from, to] of [
      [13, 3, 8],
      [10, 3, 7],
      [7, 3, 9],
      [13, 24, 29],
      [10, 25, 29],
      [7, 23, 29],
    ]) {
      const isLeft = from < 16
      const y = row * 60
      cut(box(from * 60, y + 16, (to - from) * 60, 14), {
        ...timber,
        cut: strips(0, 60),
      })
      cut(
        limb(
          [
            isLeft ? 180 : 1740,
            y + 118,
            isLeft ? to * 60 - 40 : from * 60 + 40,
            y + 28,
          ],
          [11, 9],
        ),
        { ...timber, cut: strips(0.4, 66) },
      )
    }
    // The bar across the dial hangs from the roof.
    for (const x of [750, 1170]) {
      cut(limb([x, 60, x, 256], [9, 9]), {
        colors: COPPER,
        light: 0.6,
        cut: strips(Math.PI / 2, 46),
        lead: 5,
      })
    }
  },
}
