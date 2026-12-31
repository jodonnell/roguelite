import { line, wash } from "@/src/draw/glass/brush"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane, starOf } from "./look"

const PETALLED = { deep: "#4a1aa0", high: "#ffc4ff", round: 12 }

/** In the hand of a foxglove, which is about to begin. */
export const conductorsBaton: FindLook = {
  colors: ["#fff0c8", "#ffffff", "#d78cff"],
  emblem: [
    pane(limb([-20, 90, -16, 60, -14, 40], [9, 8, 8]), "#4cb46c", {
      outer: 5,
      painted: { deep: "#0e4a50", high: "#d0f8a0", round: 7 },
    }),
    pane(limb([-42, 34, 14, -20, 66, -70], [6, 5, 3.5]), "#fff4d8", {
      light: 1.4,
      outer: 5.5,
      painted: { deep: "#a88ac8", high: "#ffffff", round: 5 },
    }),
    pane(starOf(68, -70, 20, 7, 4), "#ffe88a", { light: 1.7, outer: 4.5 }),
    // A glove with its thumb over the handle.
    pane(
      [
        -48, -8, -34, -32, -14, -38, 8, -30, 20, -10, 20, 14, 8, 36, -16, 44,
        -42, 34, -54, 12,
      ],
      ["#a548e8", "#c065f5", "#a548e8", "#c065f5"],
      {
        light: 1.15,
        cut: (x, y) => Math.floor((x * 0.5 - y * 0.86 + 52) / 24),
        painted: {
          ...PETALLED,
          round: 26,
          strokes: [wash([-42, 22, -18, 36, 6, 26], 12, 0.35)],
        },
      },
    ),
    pane(limb([-40, -2, -18, 10, 10, 4], [11, 13, 10]), "#d78cff", {
      light: 1.25,
      outer: 6,
      painted: { ...PETALLED, strokes: [line([-6, 2, 8, 0], 2.4)] },
    }),
    pane(
      [-46, 34, -18, 44, 12, 34, 10, 54, -2, 50, -16, 60, -30, 50, -44, 54],
      "#5fc87e",
      { outer: 5.5, painted: { deep: "#0e4a50", high: "#dcffa8", round: 8 } },
    ),
  ],
}
