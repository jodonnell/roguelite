import { strips } from "@/src/draw/glass/cuts"
import { pane } from "@/src/draw/finds/look"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { fistIn, ringOf, type SetLook } from "../look"

const BRONZE = ["#f0953a", "#ffb45a", "#d87a2a"]
const ROPE = ["#ffe2a8", "#f0c478"]

const bell = (x: number, y: number, size: number) =>
  [
    -58, 46, -46, 26, -38, -26, -18, -52, 0, -58, 18, -52, 38, -26, 46, 26, 58,
    46,
  ].map((one, i) => (i % 2 ? y : x) + one * size)

export const sundayBell: SetLook<
  "bellBonnet" | "ropeGirdle" | "clapperMitt" | "stoneClogs"
> = {
  badge: [
    pane(ellipse(0, 58, 19, 17), "#ffe2a8", { light: 1.4 }),
    pane(bell(0, 0, 1.35), BRONZE, { cut: strips(0, 40), outer: 10 }),
    pane(ringOf(0, -76, 13, 6), "#ffe2a8", { light: 1.4, outer: 6 }),
  ],
  pieces: {
    bellBonnet: (metal) => [
      pane(limb([-52, 34, -40, 66, -8, 82], [8, 7, 5]), ROPE, { light: 1.2 }),
      pane(limb([52, 34, 40, 66, 8, 82], [8, 7, 5]), ROPE, { light: 1.2 }),
      pane(bell(0, -4, 1.18), BRONZE, { cut: strips(0, 36), light: 1.25 }),
      pane(
        [-82, 34, -62, 24, 0, 30, 62, 24, 82, 34, 74, 56, 0, 60, -74, 56],
        metal,
        { cut: strips(0, 42), light: 1.25 },
      ),
      pane(ringOf(0, -76, 11, 6), metal, { light: 1.35, outer: 6 }),
      pane([-14, 76, -26, 90, 0, 84, 26, 90, 14, 76, 0, 80], "#ffb45a", {
        light: 1.2,
        outer: 5,
      }),
    ],
    ropeGirdle: (metal) => [
      ...[-26, 4, 34].map((y) =>
        pane(
          limb([-76, y - 8, -40, y + 5, 0, y + 9, 40, y + 5, 76, y - 8], [15]),
          ROPE,
          { cut: strips(0.7, 20), light: 1.2 },
        ),
      ),
      pane([-24, -34, 24, -34, 32, 6, 24, 48, -24, 48, -32, 6], metal, {
        cut: (x, y) => (x < 0 ? 0 : 1) + (y > 6 ? 1 : 0),
        light: 1.3,
      }),
      pane(bell(0, 10, 0.3), BRONZE, { light: 1.4, outer: 5 }),
      pane(limb([34, 46, 44, 66, 38, 88], [8, 7, 9]), ROPE, { light: 1.2 }),
    ],
    clapperMitt: (metal) => [
      pane([-86, 16, -62, -28, -26, -8, -48, 38], ROPE, {
        isSharp: true,
        cut: strips(0.5, 22),
        light: 1.2,
      }),
      ...fistIn(BRONZE),
      pane(limb([22, -24, 46, 0], [10, 9]), metal, { light: 1.3 }),
      pane(ellipse(58, 24, 32, 31), metal, {
        light: 1.3,
        cut: (x, y) => (x + y < 74 ? 1 : x < 58 ? 0 : 2),
      }),
    ],
    stoneClogs: (metal) => [
      pane(
        [-66, -30, -34, -46, 4, -34, 30, 0, 80, 8, 84, 36, -68, 36],
        ["#b9a184", "#d6bf9e", "#9a846a"],
        { cut: (x, y) => (x < -26 ? 0 : x < 26 ? 1 : 2) + (y > 14 ? 1 : 0) },
      ),
      pane(
        [-70, 32, 86, 32, 84, 70, 34, 70, 30, 54, -16, 54, -20, 70, -70, 70],
        metal,
        {
          isSharp: true,
          cut: strips(0, 52),
          light: 1.2,
        },
      ),
      pane(limb([-26, -44, 0, -14, 40, -4], [8, 9, 6]), "#ffb45a", {
        light: 1.35,
        outer: 6,
      }),
    ],
  },
}
