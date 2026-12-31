import { bricks, fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Picture } from "./picture"

/** Where the sun goes down. */
const SUN = { x: 0, y: -262 }

/** Places in the sun and beside it, from the middle of the window. */
export const EMBERS = [
  { x: 0, y: 112 },
  { x: -120, y: 128 },
  { x: 120, y: 128 },
]

/** From the first of the skein to the last on either side. */
const SKEIN = [
  [0, -610, 1],
  [-86, -574, 0.9],
  [92, -580, 0.9],
  [-172, -528, 0.8],
  [186, -540, 0.8],
  [-256, -474, 0.7],
  [276, -492, 0.7],
] as const

/** A goose from below, on its way up and out. */
const goose = (x: number, y: number, size: number) =>
  [
    0, -46, 8, -14, 24, -12, 58, -30, 66, -18, 34, 8, 10, 14, 6, 34, 0, 40, -6,
    34, -10, 14, -34, 8, -66, -18, -58, -30, -24, -12, -8, -14,
  ].map((value, i) => value * size + (i % 2 ? y : x))

/** Geese in a skein, over fields that are sewn together like a quilt. */
export const gooseFields: Picture = {
  shape: "arch",
  width: 860,
  height: 800,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#3a6ab8", "#5a7ad0", "#7a62c0", "#3f8ab0", "#a070c8"],
      light: (x, y) =>
        0.44 + 0.5 * Math.exp(-(x * x * 0.5 + (y - SUN.y) ** 2) / 60000),
      cut: fan(SUN.x, SUN.y, 17, [150, 250, 350, 470]),
      lead: 8,
    })
    cut(ellipse(SUN.x, SUN.y, 210, 150), {
      colors: ["#f4a45a", "#f0b85c", "#ec8f6a"],
      light: 0.95,
      cut: fan(SUN.x, SUN.y, 15, [140]),
      lead: 6,
    })
    cut(ellipse(SUN.x, SUN.y, 104, 104), {
      colors: ["#ffe08a", "#ffd060"],
      light: 1.3,
      cut: fan(SUN.x, SUN.y, 9, [44]),
      lead: 7,
    })
    // Hills behind hills, each a patchwork.
    cut([-460, -262, -300, -300, -120, -262, 40, -216, 40, 20, -460, 20], {
      colors: ["#4aa08a", "#8a72c0", "#d08ab0", "#5a90b8"],
      light: 0.62,
      cut: bricks(74, 48, 0.2),
      lead: 6,
    })
    cut([460, -276, 310, -306, 150, -258, -60, -196, -60, 20, 460, 20], {
      colors: ["#d8a04a", "#5aa890", "#c87aa8", "#7a78c8"],
      light: 0.66,
      cut: bricks(82, 52, -0.2),
      lead: 6,
    })
    cut(
      [-460, -120, -240, -156, 0, -132, 230, -98, 460, -128, 460, 20, -460, 20],
      {
        colors: ["#c880b0", "#4a9a98", "#d8a850", "#8470c4", "#6a9ac8"],
        light: 0.7,
        cut: bricks(112, 66, 0.06),
        lead: 7,
      },
    )
    for (const [x, y, size] of SKEIN) {
      cut(goose(x, y, size * 1.12), {
        colors: ["#fff4dc", "#ffe8c8"],
        light: 1.12,
        cut: strips(0, 40),
        lead: 5,
      })
    }
  },
}
