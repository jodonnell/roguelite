import { strips } from "@/src/draw/glass/cuts"
import { pane } from "@/src/draw/finds/look"
import { arch, ellipse, limb } from "@/src/draw/glass/shapes"
import { fistIn, ringOf, type SetLook } from "../look"

const DOOR = ["#2f9a80", "#3fb894", "#26806c"]
const LIGHT = "#b8f5d8"

export const nightPorter: SetLook<
  "knockerCap" | "hingedWaistcoat" | "doorstopFist" | "wrongKeys"
> = {
  // A door with a light behind it.
  badge: [
    pane(arch(0, 74, 104, 148), DOOR, { cut: strips(0, 35), outer: 10 }),
    pane(arch(0, -14, 46, 42), LIGHT, { light: 1.5 }),
    pane(ellipse(30, 24, 10), "#ffe28a", { light: 1.5 }),
  ],
  pieces: {
    knockerCap: (metal) => [
      pane(
        [-66, 30, -62, -12, -40, -48, 0, -62, 40, -48, 62, -12, 66, 30],
        DOOR,
        { cut: strips(0, 34), light: 1.2 },
      ),
      pane([-82, 26, 82, 26, 78, 54, -78, 54], metal, {
        cut: strips(0, 40),
        isSharp: true,
        light: 1.2,
      }),
      pane(ellipse(0, -66, 13, 12), metal, { light: 1.3 }),
      pane(ringOf(4, 14, 27, 7, 0), metal, { light: 1.35, outer: 7 }),
      pane(ellipse(4, -14, 15, 13), metal, { light: 1.3 }),
    ],
    hingedWaistcoat: (metal) => [
      pane([-30, -72, -62, -58, -70, 0, -62, 72, -4, 78, -4, -30], DOOR, {
        cut: strips(Math.PI / 2, 38),
        isSharp: true,
        light: 1.15,
      }),
      pane([30, -72, 62, -58, 70, 0, 62, 72, 4, 78, 4, -30], DOOR, {
        cut: strips(Math.PI / 2, 38),
        isSharp: true,
        light: 1.3,
      }),
      ...[-34, 34].flatMap((y) => [
        pane(limb([-72, y, -46, y, -26, y - 4], [11, 9, 4]), metal, {
          light: 1.3,
          outer: 6,
        }),
        pane(limb([72, y, 46, y, 26, y - 4], [11, 9, 4]), metal, {
          light: 1.3,
          outer: 6,
        }),
      ]),
      pane(ellipse(14, 14, 9), "#ffe28a", { light: 1.5, outer: 5 }),
    ],
    doorstopFist: (metal) => [
      // The cuff, the fist and the wedge that it holds.
      pane([-78, -6, -40, -40, -14, -10, -52, 30], DOOR, {
        cut: strips(0.8, 22),
        isSharp: true,
        light: 1.2,
      }),
      ...fistIn(["#3fb894", "#56cfa8", "#2f9a80"]),
      pane([-18, 66, 84, 66, 84, 14, 60, 10], metal, {
        cut: strips(0, 36),
        isSharp: true,
        light: 1.25,
      }),
      pane(limb([-52, -34, -26, -4], [8]), metal, { light: 1.3, outer: 6 }),
    ],
    wrongKeys: (metal) => [
      pane(ringOf(0, -36, 34, 8), metal, { light: 1.35, outer: 7 }),
      ...[
        { turn: 0.55, colors: "#56cfa8" },
        { turn: 0, colors: metal[0] },
        { turn: -0.55, colors: LIGHT },
      ].flatMap(({ turn, colors }) => {
        const at = (x: number, y: number) => [
          Math.cos(turn) * x - Math.sin(turn) * y,
          -8 + Math.sin(turn) * x + Math.cos(turn) * y,
        ]
        const put = (...points: number[]) =>
          points.flatMap((_, i) => (i % 2 ? [] : at(points[i], points[i + 1])))
        return [
          pane(put(-6, 0, 6, 0, 6, 84, -6, 84), colors, {
            isSharp: true,
            light: 1.3,
            outer: 6,
          }),
          pane(
            put(4, 58, 24, 58, 24, 68, 14, 72, 24, 76, 24, 86, 4, 86),
            colors,
            {
              isSharp: true,
              light: 1.3,
              outer: 6,
            },
          ),
        ]
      }),
    ],
  },
}
