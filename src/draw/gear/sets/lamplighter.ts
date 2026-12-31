import { fan, strips } from "@/src/draw/glass/cuts"
import { pane, starOf } from "@/src/draw/finds/look"
import { box, ellipse, limb } from "@/src/draw/glass/shapes"
import { ringOf, type SetLook } from "../look"

const DUSK = ["#5a6ac8", "#7484e0", "#4856a8"]
const GLOW = ["#e4ff8a", "#f8ffd0", "#c4ea5a"]

export const lamplighter: SetLook<
  "lanternHat" | "mothCoat" | "ladderBoots" | "jarOfDusk"
> = {
  // A lamp with its light on.
  badge: [
    pane(ringOf(0, -72, 14, 6), "#7484e0", { light: 1.2, outer: 6 }),
    pane([-34, -40, 34, -40, 52, 54, -52, 54], GLOW, {
      isSharp: true,
      light: 1.5,
      cut: fan(0, 16, 5),
      outer: 10,
    }),
    pane([-46, -58, 46, -58, 38, -36, -38, -36], DUSK, { isSharp: true }),
    pane(box(-58, 50, 116, 24), DUSK, { isSharp: true }),
  ],
  pieces: {
    lanternHat: (metal) => [
      pane([-80, 34, 80, 34, 70, 56, -70, 56], metal, {
        isSharp: true,
        cut: strips(0, 40),
        light: 1.2,
      }),
      pane(box(-42, -36, 84, 72), GLOW, {
        isSharp: true,
        light: 1.55,
        cut: strips(0, 28),
      }),
      pane([-9, 24, -13, 6, 0, -22, 13, 6, 9, 24], "#fffdf0", {
        light: 1.9,
        outer: 3,
      }),
      pane([-56, -34, 0, -74, 56, -34], metal, {
        isSharp: true,
        light: 1.25,
        cut: strips(0, 28),
      }),
      pane(ringOf(0, -78, 9, 5), metal, { light: 1.3, outer: 5 }),
    ],
    mothCoat: (metal) => [
      pane(
        [
          -26, -74, -58, -56, -86, 4, -60, 16, -56, 74, -20, 66, 0, 78, 20, 66,
          56, 74, 60, 16, 86, 4, 58, -56, 26, -74, 0, -56,
        ],
        DUSK,
        { cut: strips(0, 36), light: 1.2 },
      ),
      // The light in its holes
      ...[
        [-32, 34, 12],
        [30, 46, 10],
        [38, -14, 9],
        [-40, -20, 8],
      ].map(([x, y, r]) =>
        pane(ellipse(x, y, r, r * 1.15), GLOW[0], { light: 1.8, outer: 4 }),
      ),
      pane([-28, -76, 0, -54, 28, -76, 22, -40, 0, -26, -22, -40], metal, {
        light: 1.25,
        cut: (x) => (x < 0 ? 0 : 1),
      }),
      // A moth keeps it shut.
      pane([0, 0, -26, -16, -22, 12, 0, 8, 22, 12, 26, -16], "#fff6dc", {
        light: 1.4,
        cut: (x) => (x < 0 ? 0 : 1),
        outer: 5,
      }),
    ],
    ladderBoots: (metal) => [
      pane(
        [-36, -76, 14, -76, 16, -28, 50, -14, 76, 8, 74, 22, -44, 22, -46, -20],
        DUSK,
        { cut: (x, y) => (y < -40 ? 0 : x < 14 ? 1 : 2), light: 1.25 },
      ),
      pane(box(-40, 18, 14, 66), metal, { isSharp: true, light: 1.3 }),
      pane(box(54, 18, 14, 66), metal, { isSharp: true, light: 1.3 }),
      pane(box(-34, 34, 96, 11), metal, {
        isSharp: true,
        light: 1.3,
        outer: 6,
      }),
      pane(box(-34, 60, 96, 11), metal, {
        isSharp: true,
        light: 1.3,
        outer: 6,
      }),
      pane(box(-42, -80, 62, 16), GLOW[2], { isSharp: true, light: 1.4 }),
    ],
    jarOfDusk: (metal) => [
      pane(
        [
          -34, -44, 34, -44, 58, -18, 60, 60, 40, 78, -40, 78, -60, 60, -58,
          -18,
        ],
        ["#4856a8", "#6a5cc8", "#a070d8", "#e8a0c8"],
        {
          cut: (_, y) => (y < -10 ? 0 : y < 22 ? 1 : y < 50 ? 2 : 3),
          light: 1.25,
        },
      ),
      ...[
        [-22, 10],
        [20, 34],
        [4, -18],
      ].map(([x, y], i) =>
        pane(starOf(x, y, 15 - i * 2, 6, 4), GLOW[1], {
          isSharp: true,
          light: 1.9,
          outer: 3,
        }),
      ),
      pane(box(-42, -72, 84, 28), metal, {
        isSharp: true,
        light: 1.3,
        cut: strips(0, 28),
      }),
      pane(limb([-40, -40, 0, -34, 40, -40], [5]), "#e4ff8a", {
        light: 1.3,
        outer: 4,
      }),
    ],
  },
}
