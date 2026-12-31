import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { line } from "@/src/draw/glass/brush"
import { type FindLook, pane } from "./look"

const SLICE = [
  -34, 30, -34, -10, -44, -22, -38, -38, -18, -44, 18, -44, 38, -38, 44, -22,
  34, -10, 34, 30,
]
const moved = (points: readonly number[], x: number, y: number) =>
  points.map((at, i) => at + (i % 2 ? y : x))

/** A fork that goes on and on, and what it was made for. */
export const toastingFork: FindLook = {
  colors: ["#ffc25a", "#fff0c0", "#b4f05e"],
  pops: 34,
  emblem: [
    pane(limb([-84, 84, -8, 8], [8, 7]), ["#a8683a", "#c8844a"], {
      cut: strips(0.78, 40),
    }),
    pane(limb([-8, 8, 22, -22], [7, 7]), "#c0d0f0", { light: 1.25 }),
    // Two prongs go in behind the slice, and come out over it.
    pane(limb([2, -34, 30, -62, 58, -88], [6, 5, 2]), "#dce8ff", {
      light: 1.35,
      outer: 6,
    }),
    pane(limb([34, -2, 62, -30, 88, -58], [6, 5, 2]), "#dce8ff", {
      light: 1.35,
      outer: 6,
    }),
    pane(moved(SLICE, 22, -14), ["#e8a04a", "#d88a3c"], {
      cut: strips(1.2, 60),
      light: 1.15,
    }),
    pane(
      moved(
        SLICE.map((at) => at * 0.72),
        22,
        -14,
      ),
      "#ffe8a8",
      {
        light: 1.35,
        outer: 3,
        painted: {
          deep: "#e09848",
          high: "#fff8d0",
          strokes: [
            // Somebody looks out of it, and minds the heat.
            line([8, -22, 13, -18, 18, -22], 4, { paint: "#8a4a2c" }),
            line([27, -22, 32, -18, 37, -22], 4, { paint: "#8a4a2c" }),
          ],
        },
      },
    ),
    pane(ellipse(23, -4, 5, 4), "#a85a34", { light: 0.8, outer: 0 }),
    pane(
      [
        -62, 18, -74, 4, -70, -16, -58, -34, -52, -14, -44, -20, -40, 4, -48,
        18,
      ],
      ["#b4f05e", "#8ed848"],
      { cut: strips(0.2, 16), light: 1.35, outer: 5 },
    ),
  ],
}
