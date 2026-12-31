import { pane } from "@/src/draw/finds/look"
import {
  alongLines,
  between,
  line,
  ring,
  spot,
  wash,
} from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { fistIn, type SetLook } from "../look"

/** Turned from the leg of a table, polished by a hundred years of falling over. */
const IVORY = ["#f6e2b4", "#fff0cc"]
const BAND = ["#4a9a5c", "#5cb06c"]
const WALNUT = ["#a86a3e", "#bd7c4a"]
const FELT = ["#3f8a58", "#52a068", "#347a4c"]
const wooden = { deep: "#8a5a6a", high: "#fffbe6", hatch: 0.1 }

/** The right side of a skittle, from its head down to its foot. */
const SIDE = [
  0, -88, 15, -84, 24, -70, 23, -56, 14, -40, 13, -28, 24, -4, 34, 24, 33, 50,
  22, 82, 0, 84,
]
const outline = [
  ...SIDE,
  ...Array.from({ length: SIDE.length / 2 - 2 }, (_, i) => {
    const at = SIDE.length - 4 - i * 2
    return [-SIDE[at], SIDE[at + 1]]
  }).flat(),
]

/** One skittle, with two green bands around its neck. Its middle is at 0, 0. */
export const skittle: Glass = [
  pane(outline, IVORY, {
    light: 1.25,
    outer: 9,
    cut: alongLines([4, -90, 6, 0, 2, 90]),
    painted: {
      ...wooden,
      round: 22,
      grain: Math.PI / 2,
      strokes: [
        wash([-14, -30, -22, 20, -12, 74], 14, 0.4),
        ...between(
          [-18, 10, -20, 44, -12, 70],
          [16, 6, 22, 40, 14, 72],
          3,
          (points) => line(points, 2.5, { paint: "shade", strength: 0.5 }),
        ),
        line([14, 14, 22, 34, 18, 60], 6, { paint: "light" }),
      ],
    },
  }),
  pane([-15, -45, 15, -45, 14, -27, -14, -27], BAND, {
    light: 1.25,
    outer: 6,
    painted: { deep: "#23506a", high: "#d8f2a0", round: 8 },
  }),
]

/** Three holes for the fingers. */
const holes = (x: number, y: number, size: number) =>
  [
    [-0.3, -0.1],
    [0.1, -0.34],
    [0.2, 0.1],
  ].map(([right, down]) =>
    spot(ring(x + right * size, y + down * size, size * 0.14), "ink"),
  )

const ballAt = (x: number, y: number, size: number) =>
  pane(ellipse(x, y, size), BAND, {
    light: 1.2,
    outer: 8,
    cut: alongLines([x - size, y + size * 0.4, x, y, x + size, y - size * 0.7]),
    painted: {
      deep: "#1f4a6e",
      high: "#e6f6a8",
      round: size * 0.8,
      hatch: 0.1,
      strokes: holes(x, y, size),
    },
  })

export const skittleAlley: SetLook<
  "kingpinHat" | "threeHoledMitten" | "borrowedSlippers" | "scoreSlate"
> = {
  badge: [...skittle, ballAt(38, 54, 32)],
  pieces: {
    // The top half of the king of them all, with the crown that he bowls in.
    kingpinHat: (metal) => [
      pane(
        [
          0, -52, 20, -48, 32, -32, 30, -12, 22, 2, 26, 22, 46, 48, -46, 48,
          -26, 22, -22, 2, -30, -12, -32, -32, -20, -48,
        ],
        IVORY,
        {
          light: 1.25,
          cut: alongLines([4, -56, 5, 0, 12, 54]),
          painted: {
            ...wooden,
            round: 22,
            grain: Math.PI / 2,
            strokes: [
              wash([-16, -20, -14, 4, -30, 42], 14, 0.4),
              line([18, 12, 24, 30, 36, 44], 6, { paint: "light" }),
            ],
          },
        },
      ),
      pane([-24, -6, 24, -6, 24, 12, -24, 12], BAND, {
        light: 1.25,
        outer: 6,
        painted: { deep: "#23506a", high: "#d8f2a0", round: 8 },
      }),
      pane(
        [-30, -40, -36, -80, -14, -62, 0, -88, 14, -62, 36, -80, 30, -40],
        metal,
        {
          isSharp: true,
          light: 1.35,
          cut: strips(0, 22),
        },
      ),
      pane(
        [-80, 52, -52, 36, 0, 46, 52, 36, 80, 52, 62, 72, 0, 78, -62, 72],
        FELT,
        {
          light: 1.25,
          cut: alongLines([-26, 30, -20, 84], [26, 30, 30, 84]),
          painted: { deep: "#1f4a6e", high: "#c8f0a0", round: 14, hatch: 0.12 },
        },
      ),
    ],
    threeHoledMitten: (metal) => [
      pane([-88, 18, -64, -28, -28, -8, -50, 42], FELT, {
        isSharp: true,
        cut: strips(0.5, 26),
        light: 1.25,
      }),
      ...fistIn(IVORY.concat("#d8b888")),
      pane([-60, -30, -50, -38, -26, -10, -42, 42, -54, 36, -40, -8], metal, {
        light: 1.35,
      }),
      ballAt(50, 34, 36),
    ],
    // Two colors, as nobody would steal them.
    borrowedSlippers: (metal) => [
      pane(
        [-66, -34, -34, -46, 0, -32, 26, 2, 70, 8, 86, 26, 84, 44, -70, 44],
        [FELT[1], IVORY[0], FELT[1]],
        {
          light: 1.25,
          cut: alongLines([-24, -60, -14, 60], [30, -40, 40, 60]),
          painted: {
            deep: "#4a4a7a",
            high: "#fff6d0",
            round: 18,
            hatch: 0.1,
            strokes: [
              wash([-60, 34, 0, 38, 76, 36], 10, 0.45),
              ...[0, 1, 2].map((i) =>
                line([-8 + i * 13, -18 + i * 12, 10 + i * 11, -26 + i * 14], 4),
              ),
              line([44, 14, 62, 16, 76, 26], 5, { paint: "light" }),
            ],
          },
        },
      ),
      pane([-74, 42, 88, 42, 86, 62, -72, 62], metal, {
        isSharp: true,
        cut: strips(0, 54),
        light: 1.25,
      }),
      pane(limb([-64, -36, -48, -48, -32, -44], [8, 9, 8]), metal, {
        light: 1.35,
        outer: 6,
      }),
    ],
    scoreSlate: (metal) => [
      pane(limb([-14, -60, 0, -84, 14, -60], [5, 6, 5]), IVORY, {
        light: 1.3,
        outer: 6,
      }),
      pane([-62, -62, 62, -62, 66, 72, -66, 72], WALNUT, {
        isSharp: true,
        light: 1.2,
        cut: alongLines([-60, 80, 60, -70]),
        painted: { deep: "#5a3060", high: "#ffd8a0", round: 10, hatch: 0.12 },
      }),
      pane([-46, -44, 46, -44, 48, 54, -48, 54], ["#3d5a78", "#46688a"], {
        isSharp: true,
        light: 1.05,
        cut: alongLines([-50, 30, 50, -20]),
        painted: {
          round: 8,
          strokes: [
            ...[-30, -16, -2, 12].map((x) =>
              line([x, -28, x - 2, -4], 6, {
                paint: "#fffbe8",
                strength: 1,
              }),
            ),
            line([-38, -10, 22, -24], 6, { paint: "#fffbe8", strength: 1 }),
            ...[-24, -8, 8].map((x) =>
              line([x, 16, x + 1, 40], 6, { paint: "#fffbe8", strength: 1 }),
            ),
          ],
        },
      }),
      ...[
        [-60, -60],
        [60, -60],
        [-63, 69],
        [63, 69],
      ].map(([x, y]) =>
        pane(ellipse(x, y, 13), metal, { light: 1.4, outer: 6 }),
      ),
    ],
  },
}
