import { bricks, fan, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

const BRONZE = ["#4a7a8a", "#3f6a86", "#588c90", "#46608a"]
const GOLD = ["#e0aa4a", "#f0c060"]
const OAK = ["#6a4030", "#7a4c36", "#5c382c"]

/** Places along the crack, from the middle of the window. */
export const CRACK = [
  { x: 84, y: -130 },
  { x: 124, y: 30 },
  { x: 104, y: 190 },
]

/** One side of the bell, from its shoulder down to its rim. */
const SIDE = [
  [128, -664],
  [236, -628],
  [296, -540],
  [326, -400],
  [362, -260],
  [430, -164],
  [470, -116],
] as const
const half = (way: 1 | -1) => SIDE.flatMap(([x, y]) => [x * way, y] as const)
const outlineOfBell = [
  ...half(1),
  ...[240, -84, 0, -74, -240, -84],
  ...SIDE.toReversed().flatMap(([x, y]) => [-x, y]),
]

/** A band around it, as wide as the bell is there. */
const BANDS = [
  [-560, 276, 11],
  [-236, 372, 13],
  [-204, 394, 9],
] as const

/** The great bell, which fills the hall. The light gets in where it is cracked. */
export const crackedBell: Picture = {
  shape: "arch",
  width: 1340,
  height: 800,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#8a3a34", "#a04a34", "#7a3238", "#b05c38"],
      light: (x, y) =>
        0.4 + 0.5 * Math.exp(-(x * x * 0.5 + (y + 330) ** 2) / 150000),
      cut: fan(0, -330, 14, [420, 560]),
      lead: 8,
    })
    // The fire behind it, which is what one sees of its shape
    cut(ellipse(0, -360, 520, 420, 48), {
      colors: ["#e8823c", "#f0a04a", "#dc7038"],
      light: (x, y) =>
        0.55 + 0.4 * Math.exp(-(x * x + (y + 200) ** 2) / 120000),
      cut: fan(0, -360, 18),
      lead: 7,
    })
    // The tree that it hangs from is as long as the hall is wide
    cut([-680, -758, 680, -758, 680, -686, -680, -686], {
      colors: OAK,
      light: 0.6,
      cut: strips(0, 226),
      lead: 8,
    })
    for (const x of [-92, 92]) {
      cut(limb([x, -770, x, -700, x * 0.7, -650], [20, 20, 16]), {
        colors: GOLD,
        light: 0.8,
        lead: 6,
      })
    }
    cut(limb([0, -110, 4, -70, 0, -44], [22, 26, 22]), {
      colors: ["#a8643a"],
      light: 0.72,
    })
    cut(ellipse(0, -36, 62, 50), {
      colors: ["#c87c36", "#d89044"],
      light: 0.8,
      cut: fan(0, -36, 6),
    })
    cut(outlineOfBell, {
      colors: BRONZE,
      light: (x, y) =>
        0.46 + 0.26 * Math.exp(-((x - 150) ** 2 + (y + 470) ** 2) / 60000),
      isSoft: true,
      cut: bricks(232, 168, 9),
      lead: 9,
    })
    for (const [y, wide, thick] of BANDS) {
      cut(
        limb(
          [
            -wide,
            y,
            -wide * 0.5,
            y + 20,
            0,
            y + 27,
            wide * 0.5,
            y + 20,
            wide,
            y,
          ],
          [thick],
        ),
        { colors: GOLD, light: 0.82, cut: strips(0, 148), lead: 5 },
      )
    }
    // The crack, all light, from the rim nearly up to the shoulder
    cut(
      [
        92, -80, 130, -170, 88, -236, 146, -318, 92, -392, 122, -462, 74, -556,
        98, -466, 62, -392, 108, -316, 46, -232, 84, -170, 30, -76,
      ],
      {
        colors: ["#fff0b0", "#ffe07a"],
        light: 1.5,
        cut: strips(Math.PI / 2, 108),
        lead: 7,
      },
    )
  },
}
