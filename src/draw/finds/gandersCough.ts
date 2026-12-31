import { strips } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** Bless him. */
export const gandersCough: FindLook = {
  colors: ["#ffcf3e", "#fffbe0", "#ffa82e"],
  emblem: [
    pane(
      [-88, 84, -88, 52, -66, 30, -36, 34, -10, 58, -4, 84],
      ["#f4f8ff", "#dfe8f8"],
      { cut: strips(0.9, 40), light: 1.35 },
    ),
    pane(
      [
        -72, 58, -78, 14, -58, -34, -20, -44, -18, -20, -40, -4, -44, 26, -30,
        60,
      ],
      ["#f8faff", "#ffffff"],
      { light: 1.4, cut: strips(1.3, 58) },
    ),
    pane(
      [-52, -52, -30, -84, 6, -84, 24, -60, 14, -36, -14, -28, -42, -32],
      "#ffffff",
      { light: 1.4 },
    ),
    pane([12, -72, 62, -80, 58, -62, 18, -52], ["#ffa83a"], {
      isSharp: true,
      light: 1.2,
    }),
    pane([10, -46, 52, -36, 44, -22, 2, -32], ["#ffa83a"], {
      isSharp: true,
      light: 1.2,
    }),
    pane([-20, -70, 0, -60, -16, -54], DARK, {
      light: 0.4,
      isSharp: true,
      outer: 2,
    }),
    pane([-72, 36, -30, 40, -34, 54, -70, 50], "#5ab8d8"),
    pane(ellipse(48, 26, 29, 37, 16), ["#ffcb3a", "#ffd85e", "#ffbe2a"], {
      light: 1.5,
      cut: strips(0.5, 24),
    }),
    pane(ellipse(38, 12, 6, 9), "#fffbe0", { light: 1.8, outer: 0 }),
  ],
}
