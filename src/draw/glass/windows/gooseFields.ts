import { bricks, fan, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

/** Where the sun goes down. */
const SUN = { x: 0, y: -262 }

/** Places in the sun and beside it, from the middle of the window. */
export const EMBERS = [
  { x: 0, y: 112 },
  { x: -120, y: 128 },
  { x: 120, y: 128 },
]

/** The first of the skein, and those that follow it higher and lower. */
const SKEIN = [
  [-250, -462, 1.05],
  [-126, -556, 1],
  [26, -632, 0.92],
  [-70, -446, 0.92],
  [98, -506, 0.86],
  [252, -478, 0.78],
] as const

/** A goose that flies to the left, with its neck far out and its wings high. */
const goose = (x: number, y: number, size: number) => {
  const placed = (points: readonly number[]) =>
    points.map((value, i) => value * size + (i % 2 ? y : x))
  return {
    far: placed([-14, -4, 12, -8, 46, -62, 40, -82, 6, -58, -18, -26]),
    body: placed(
      limb(
        [62, 6, 36, 6, 6, 4, -22, -2, -50, -12, -72, -13],
        [3, 13, 17, 13, 6, 7],
      ),
    ),
    beak: placed([-76, -19, -95, -11, -76, -7]),
    near: placed([-16, -2, 20, -2, 74, -48, 80, -72, 40, -62, 2, -34]),
  }
}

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
      const { far, body, beak, near } = goose(x, y, size)
      const white = { colors: ["#fff4dc", "#ffe4c0"], light: 1.1, lead: 5 }
      cut(far, { ...white, light: 0.86, cut: strips(-0.9, 26) })
      cut(body, { ...white, cut: strips(0, 44) })
      cut(beak, { colors: ["#ffa640"], light: 1.1, lead: 4 })
      cut(near, { ...white, cut: strips(-0.7, 25) })
    }
  },
}
