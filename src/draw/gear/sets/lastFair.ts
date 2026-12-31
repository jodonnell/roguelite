import { fan, strips } from "@/src/draw/glass/cuts"
import { pane, starOf } from "@/src/draw/finds/look"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { fistIn, ringOf, type SetLook } from "../look"

const PINK = ["#ff8ad0", "#fff0f8", "#ff8ad0", "#e868c0"]
const STRIPES = ["#ff8ad0", "#fff0f8"]

export const lastFair: SetLook<
  "paperCrown" | "barkersWaistcoat" | "quoitCuff" | "goldfishBowl"
> = {
  // The top of a tent.
  badge: [
    pane([0, -62, 78, 14, 62, 74, -62, 74, -78, 14], STRIPES, {
      isSharp: true,
      cut: fan(0, -62, 22),
      outer: 10,
      light: 1.25,
    }),
    pane(
      [-84, 8, 84, 8, 62, 32, 42, 14, 21, 34, 0, 14, -21, 34, -42, 14, -62, 32],
      "#ffd45a",
      {
        isSharp: true,
        light: 1.35,
      },
    ),
    pane([0, -90, 34, -78, 0, -64], "#ffd45a", { isSharp: true, light: 1.4 }),
  ],
  pieces: {
    paperCrown: (metal) => [
      pane(
        [-74, 44, -80, -44, -42, -6, 0, -70, 42, -6, 80, -44, 74, 44],
        PINK,
        { isSharp: true, cut: strips(0, 30), light: 1.3 },
      ),
      pane([-78, 30, 78, 30, 74, 58, -74, 58], metal, {
        isSharp: true,
        cut: strips(0, 39),
        light: 1.25,
      }),
      ...[
        [-80, -50],
        [0, -76],
        [80, -50],
      ].map(([x, y]) => pane(ellipse(x, y, 10), "#ffd45a", { light: 1.5 })),
      pane(starOf(0, 10, 20, 9, 5), "#ffd45a", { isSharp: true, light: 1.5 }),
    ],
    barkersWaistcoat: (metal) => [
      pane([-30, -74, -62, -56, -68, 0, -60, 70, -8, 80, -2, -28], STRIPES, {
        isSharp: true,
        cut: strips(0, 15),
        light: 1.25,
        inner: 3,
      }),
      pane([30, -74, 62, -56, 68, 0, 60, 70, 8, 80, 2, -28], STRIPES, {
        isSharp: true,
        cut: strips(0, 15),
        light: 1.25,
        inner: 3,
      }),
      pane([-34, -78, -8, -36, -2, -14, -34, -30], metal, { light: 1.3 }),
      pane([34, -78, 8, -36, 2, -14, 34, -30], metal, { light: 1.3 }),
      ...[8, 34, 60].map((y) =>
        pane(ellipse(0, y, 8), "#ffd45a", { light: 1.5, outer: 5 }),
      ),
      pane(limb([20, 26, 38, 40, 56, 22], [4]), "#ffd45a", {
        light: 1.4,
        outer: 4,
      }),
    ],
    quoitCuff: (metal) => [
      pane(ringOf(22, -6, 52, 12), metal, {
        light: 1.35,
        cut: fan(22, -6, 6),
      }),
      pane([-88, 26, -66, -22, -22, -2, -44, 48], STRIPES, {
        isSharp: true,
        cut: strips(0.5, 14),
        light: 1.25,
        inner: 3,
      }),
      ...fistIn(["#ff8ad0", "#ffb8e4", "#e868c0"]),
    ],
    goldfishBowl: (metal) => [
      pane(ellipse(0, 12, 72, 62), ["#d8f4ff", "#5ac0f0", "#48a4e0"], {
        cut: (_, y) => (y < -16 ? 0 : y < 34 ? 1 : 2),
        light: 1.3,
      }),
      pane([-34, 14, -62, -8, -58, 36], "#ffb03a", { light: 1.5, outer: 5 }),
      pane(ellipse(2, 14, 36, 22), ["#ffa62e", "#ffc85a"], {
        cut: (x) => (x < 4 ? 0 : 1),
        light: 1.5,
        outer: 6,
      }),
      pane(ellipse(22, 9, 6), "#1a1030", { light: 0.4, outer: 2 }),
      pane([-46, -62, 46, -62, 40, -42, -40, -42], metal, {
        isSharp: true,
        light: 1.3,
        cut: strips(0, 30),
      }),
      pane([-50, 66, 50, 66, 58, 82, -58, 82], metal, {
        isSharp: true,
        light: 1.3,
        cut: strips(0, 36),
      }),
    ],
  },
}
