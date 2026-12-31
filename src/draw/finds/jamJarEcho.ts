import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** Shut tight, and still heard. */
export const jamJarEcho: FindLook = {
  colors: ["#9adcff", "#eefaff", "#5aa8e8"],
  isBlow: true,
  emblem: [
    pane(
      [-48, -44, 48, -44, 60, -20, 60, 62, 44, 80, -44, 80, -60, 62, -60, -20],
      ["#7cc8f0", "#94d8f8", "#6cb8e4"],
      { cut: fan(0, 20, 8, [16, 34, 50]), light: 1.15 },
    ),
    pane([-8, 6, 14, 6, 22, 20, 14, 36, -8, 34, -14, 20], "#fff6d8", {
      light: 1.5,
    }),
    pane(ellipse(4, 21, 6, 8), DARK, { light: 0.4, outer: 1 }),
    pane(
      [
        -58, -66, 58, -66, 66, -36, 44, -44, 22, -34, 0, -44, -22, -34, -44,
        -44, -66, -36,
      ],
      ["#8a6ae0", "#f4ecff"],
      { isSharp: true, cut: strips(0, 18), light: 1.35 },
    ),
    pane([-50, -84, 50, -84, 54, -62, -54, -62], ["#a486f0", "#8a6ae0"], {
      isSharp: true,
      cut: strips(0, 26),
    }),
  ],
}
