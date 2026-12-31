import { pane } from "@/src/draw/finds/look"
import { alongLines, between, line, ring, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { ringOf, type SetLook } from "../look"

/** Paper with the sky behind it, and lemon for what flutters. */
const SKY = ["#4fd4e2", "#c4f6f4", "#8ae6ea", "#34b4d0"]
const LEMON = ["#fff0a0", "#ffe27a"]
const STRING = "#fff4d8"
const paper = { deep: "#3a4fb0", high: "#fffbe0", hatch: 0.1 }

/** A kite of four panes, with its two sticks. It points up. */
export const kiteOf = (x: number, y: number, size: number): Shape =>
  pane(
    [0, -86, 56, -22, 0, 74, -56, -22].map(
      (one, i) => (i % 2 ? y : x) + one * size,
    ),
    SKY,
    {
      isSharp: true,
      light: 1.35,
      outer: 5 + 5 * size,
      cut: (px, py) => (px < x ? 0 : 1) + (py < y - 22 * size ? 0 : 2),
      painted: {
        ...paper,
        round: 14 * size,
        depth: 0.7,
        strokes: [
          wash(
            [-40, -14, -20, 20, -4, 60].map(
              (one, i) => (i % 2 ? y : x) + one * size,
            ),
            12 * size,
            0.4,
          ),
          line(
            [8, -70, 28, -48, 46, -26].map(
              (one, i) => (i % 2 ? y : x) + one * size,
            ),
            5 * size,
            { paint: "light" },
          ),
        ],
      },
    },
  )

/** A bow of its tail: two scraps of paper, tied in the middle at 0, 0. */
export const bow: Glass = [
  pane([0, 0, -34, -20, -30, 18], LEMON[1], {
    isSharp: true,
    light: 1.35,
    outer: 7,
  }),
  pane([0, 0, 34, -18, 30, 20], LEMON[0], {
    isSharp: true,
    light: 1.35,
    outer: 7,
  }),
]

const bowAt = (x: number, y: number, size: number): Glass =>
  bow.map((shape) => ({
    ...shape,
    outer: 5,
    points: shape.points.map((one, i) => (i % 2 ? y : x) + one * size),
  }))

export const kiteWeather: SetLook<
  "windsockCap" | "kiteJacket" | "tiptoeShoes" | "spoolOfString"
> = {
  badge: [
    pane(limb([-2, 40, 16, 62, -14, 78, 6, 92], [5]), STRING, {
      light: 1.3,
      outer: 5,
    }),
    kiteOf(0, -16, 0.94),
    ...bowAt(12, 66, 0.62),
  ],
  pieces: {
    windsockCap: (metal) => [
      pane(
        [
          -58, 30, -50, -16, -20, -44, 14, -50, 46, -62, 84, -52, 88, -26, 62,
          -20, 44, -4, 52, 30,
        ],
        [SKY[3], LEMON[0], SKY[0], LEMON[0]],
        {
          light: 1.3,
          cut: alongLines(
            [-26, -70, -22, 40],
            [12, -70, 14, 40],
            [44, -80, 56, 10],
          ),
          painted: {
            ...paper,
            round: 20,
            strokes: [
              wash([-46, 14, -36, -14, -8, -24, 40, -30, 70, -30], 12, 0.4),
              line([-20, -30, 14, -40, 50, -52], 6, { paint: "light" }),
            ],
          },
        },
      ),
      pane(ellipse(82, -39, 9, 15), "#3a4fb0", { light: 0.9, outer: 6 }),
      pane(
        [-72, 26, -50, 18, 0, 26, 50, 18, 72, 26, 64, 50, 0, 58, -64, 50],
        metal,
        { cut: strips(0, 40), light: 1.3 },
      ),
      pane(limb([-52, 52, -46, 72, -16, 86], [6, 5, 4]), STRING, {
        light: 1.25,
        outer: 5,
      }),
    ],
    // It is a kite, with a collar and buttons.
    kiteJacket: (metal) => [
      pane([-26, -58, -82, -14, -70, 14, -34, 0], SKY[3], {
        light: 1.25,
        painted: { ...paper, round: 14 },
      }),
      pane([26, -58, 82, -14, 70, 14, 34, 0], SKY[2], {
        light: 1.25,
        painted: { ...paper, round: 14 },
      }),
      pane([-32, -66, 32, -66, 48, -6, 32, 52, 0, 84, -32, 52, -48, -6], SKY, {
        isSharp: true,
        light: 1.3,
        cut: (x, y) => (x < 0 ? 0 : 1) + (y < -4 ? 0 : 2),
        painted: {
          ...paper,
          round: 16,
          strokes: [
            ...between([-34, 0, -22, 46], [-10, 8, -6, 66], 3, (points) =>
              line(points, 2.6, { paint: "shade", strength: 0.6 }),
            ),
            line([20, -40, 36, -8, 24, 40], 5, { paint: "light" }),
          ],
        },
      }),
      pane([-36, -70, 0, -34, 36, -70, 20, -80, 0, -62, -20, -80], metal, {
        isSharp: true,
        light: 1.35,
        cut: strips(0, 80),
      }),
      ...[-14, 10, 34].map((y) =>
        pane(ellipse(0, y, 8), LEMON[1], { light: 1.45, outer: 5 }),
      ),
    ],
    // On the very tips, laced up the leg.
    tiptoeShoes: (metal) => [
      pane(limb([-40, -30, -58, -56, -34, -72], [7, 6, 5]), LEMON[0], {
        light: 1.3,
        outer: 6,
      }),
      pane(limb([-12, -36, 6, -66, 30, -70], [7, 6, 5]), LEMON[1], {
        light: 1.3,
        outer: 6,
      }),
      pane(
        [-56, -36, -8, -44, 20, -8, 52, 32, 74, 62, 58, 72, 14, 48, -44, 6],
        [SKY[0], SKY[1]],
        {
          light: 1.3,
          cut: alongLines([-20, 40, 40, -20]),
          painted: {
            ...paper,
            round: 18,
            strokes: [
              wash([-42, -4, 6, 34, 52, 62], 12, 0.45),
              line([-24, -30, 10, -8, 44, 34], 6, { paint: "light" }),
              ...[0, 1].map((i) =>
                line([-34 + i * 24, -2 + i * 22, -4 + i * 24, -28 + i * 24], 4),
              ),
            ],
          },
        },
      ),
      pane([44, 34, 62, 30, 88, 62, 78, 78, 56, 74], metal, {
        light: 1.4,
      }),
      pane([-66, -28, -46, -34, -38, 8, -58, 26], metal, { light: 1.3 }),
    ],
    spoolOfString: (metal) => [
      pane(limb([34, 24, 66, 4, 62, -44, 82, -76], [5, 5, 4, 4]), STRING, {
        light: 1.35,
        outer: 5,
      }),
      pane([-38, -44, 38, -44, 32, 0, 38, 46, -38, 46, -32, 0], LEMON, {
        light: 1.25,
        cut: alongLines([-50, 14, 50, -12]),
        painted: {
          deep: "#9a6a8a",
          high: "#fffbe0",
          round: 18,
          strokes: between(
            [-40, -26, 0, -20, 40, -32],
            [-40, 32, 0, 38, 40, 26],
            7,
            (points) => line(points, 3.4, { paint: "shade", strength: 0.75 }),
          ),
        },
      }),
      ...[-58, 58].map((y) =>
        pane(ellipse(0, y, 56, 19), metal, {
          light: 1.3,
          cut: strips(0, 38),
          painted: {
            round: 12,
            strokes: [line(ring(0, y, 14, 5), 4, { strength: 0.8 })],
          },
        }),
      ),
      pane(ringOf(0, -82, 9, 5), metal, { light: 1.35, outer: 5 }),
    ],
  },
}
