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
  [-400, -400, 1.5],
  [-210, -530, 1.4],
  [10, -640, 1.3],
  [210, -530, 1.2],
  [400, -410, 1.1],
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
  width: 1340,
  height: 800,
  isOnFloor: true,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#8a62b0", "#7a5cb0", "#a070b8", "#9468b4"],
      light: (x, y) =>
        0.42 + 0.5 * Math.exp(-(x * x * 0.4 + (y - SUN.y) ** 2) / 110000),
      cut: fan(SUN.x, SUN.y, 17, [330, 500, 660]),
      lead: 8,
    })
    cut(ellipse(SUN.x, SUN.y, 380, 300, 44), {
      colors: ["#f4a45a", "#f0b85c", "#ec9a62"],
      light: 0.85,
      cut: fan(SUN.x, SUN.y, 15, [200]),
      lead: 7,
    })
    // So large that it fills half of the sky
    cut(ellipse(SUN.x, SUN.y, 216, 216, 44), {
      colors: ["#ffe08a", "#ffd468"],
      light: 1.25,
      cut: fan(SUN.x, SUN.y, 9, [1]),
      lead: 8,
    })
    // Hills behind hills, each a patchwork.
    cut([-680, -262, -480, -306, -220, -262, 60, -206, 60, 130, -680, 130], {
      colors: ["#4aa08a", "#8a72c0", "#d08ab0"],
      light: 0.58,
      cut: bricks(168, 104, 0.2),
      lead: 7,
    })
    cut([680, -290, 480, -320, 230, -262, -60, -190, -60, 130, 680, 130], {
      colors: ["#d8a04a", "#5aa890", "#c87aa8"],
      light: 0.6,
      cut: bricks(176, 110, -0.2),
      lead: 7,
    })
    cut(
      [
        -680, -116, -360, -156, 0, -128, 340, -94, 680, -126, 680, 130, -680,
        130,
      ],
      {
        colors: ["#c880b0", "#4a9a98", "#8470c4"],
        light: 0.58,
        cut: bricks(216, 130, 0.06),
        lead: 8,
      },
    )
    for (const [x, y, size] of SKEIN) {
      const { far, body, beak, near } = goose(x, y, size)
      const white = { colors: ["#fff4dc", "#ffe4c0"], light: 1.1, lead: 5 }
      cut(far, { ...white, light: 0.86, cut: strips(-0.9, 48) })
      cut(body, { ...white, cut: strips(0, 92) })
      cut(beak, { colors: ["#ffa640"], light: 1.1, lead: 4 })
      cut(near, { ...white, cut: strips(-0.7, 46) })
    }
  },
}
