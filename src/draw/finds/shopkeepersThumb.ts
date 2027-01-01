import { line, ring, wash } from "@/src/draw/glass/brush"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const coin = (x: number, y: number, size: number) =>
  pane(ring(x, y, size, size * 0.94).slice(0, 24), "#ffc636", {
    light: 1.35,
    outer: 6,
    painted: {
      deep: "#b8541e",
      high: "#fff8b8",
      round: 12,
      strokes: [line(ring(x, y, size * 0.6), 3, { paint: "#8a3a20" })],
    },
  })

/** It leans on one pan of the scales, and looks as if it only rested. */
export const shopkeepersThumb: FindLook = {
  colors: ["#ffcf4a", "#fff4c0", "#4aa8a0"],
  emblem: [
    // The pan goes down on its side.
    pane(limb([-62, 6, -10, -8, 60, -30], [5, 7, 5]), "#3f9a96", {
      painted: { deep: "#1c2c68", high: "#b4ffe8", round: 5 },
    }),
    coin(54, -50, 19),
    pane(
      [
        -88, 34, -66, 40, -34, 42, -2, 40, 20, 34, 10, 62, -14, 76, -34, 80,
        -56, 76, -78, 60,
      ],
      ["#3f9a96", "#4fb0a6"],
      {
        painted: {
          deep: "#1c2c68",
          high: "#c0ffe8",
          round: 20,
          hatch: 0.1,
          strokes: [line([-76, 48, -34, 56, 8, 48], 4)],
        },
      },
    ),
    // The thumb, with a cuff at its other end.
    pane(
      [
        -60, 28, -62, 8, -50, -12, -28, -30, 0, -52, 26, -82, 62, -58, 40, -22,
        14, 10, -14, 34, -40, 42,
      ],
      "#e8a47c",
      {
        light: 1.25,
        painted: {
          deep: "#7a3a78",
          high: "#ffe8bc",
          round: 24,
          hatch: 0.1,
          strokes: [
            wash([44, -44, 16, -8, -14, 24], 12, 0.35),
            line([-22, -20, -12, -26, -4, -24], 3),
            line([-8, -34, 4, -39, 12, -36], 3),
          ],
        },
      },
    ),
    pane(
      [-58, 24, -58, 8, -47, -7, -32, -10, -30, 4, -38, 20, -48, 29],
      "#ffd8c0",
      {
        light: 1.4,
        outer: 4,
        painted: { deep: "#c87898", high: "#fff8e4", round: 8 },
      },
    ),
    pane([14, -88, 38, -92, 74, -66, 78, -44, 58, -38, 34, -62], "#6a58c0", {
      painted: {
        deep: "#28186c",
        high: "#d0c4ff",
        round: 12,
        strokes: [line([28, -78, 48, -64, 64, -50], 3)],
      },
    }),
  ],
}
