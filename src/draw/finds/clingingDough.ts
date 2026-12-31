import { strips } from "@/src/draw/glass/cuts"
import { EYE_LIGHT, lampEye } from "@/src/draw/glass/gaze"
import { DARK, type FindLook, pane } from "./look"

/** It has its arms around the bowl, and is asleep on its feet. */
export const clingingDough: FindLook = {
  colors: ["#ffe9c8", "#fff8e6", "#5fb0c8"],
  emblem: [
    pane(
      [-70, -4, 70, -4, 62, 34, 38, 64, 26, 80, -26, 80, -38, 64, -62, 34],
      ["#4f9cc0", "#62b4cc"],
      { cut: strips(Math.PI / 2, 30) },
    ),
    pane(
      [
        -78, 2, -80, -20, -60, -34, -50, -62, -18, -80, 20, -78, 50, -58, 60,
        -32, 80, -18, 78, 4, 72, 30, 60, 50, 46, 46, 44, 22, 30, 14, 20, 34, 12,
        62, -4, 62, -10, 32, -24, 14, -42, 20, -48, 40, -64, 40, -72, 24,
      ],
      ["#ffe6c0", "#fff2d8", "#f6d4a8"],
      { cut: strips(1.9, 44), light: 1.15 },
    ),
    pane([-10, -14, 2, -9, 14, -14, 8, -4, -4, -4], "#8a4a50", {
      light: 0.8,
      outer: 3,
    }),
    ...[-24, 26].flatMap((x, i) =>
      lampEye(
        {
          x,
          y: -34,
          size: 11,
          color: EYE_LIGHT,
          high: "#fff8c0",
          dark: DARK,
          inward: i ? -1 : 1,
        },
        "tired",
      ),
    ),
  ],
}
