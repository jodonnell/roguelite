import { ellipse } from "@/src/draw/glass/shapes"
import { strips } from "@/src/draw/glass/cuts"
import { DARK, type FindLook, pane } from "./look"

/** The weather has got out, and somebody in it has stripes. */
export const teacupStorm: FindLook = {
  colors: ["#ffcf4a", "#d8f4ff", "#8aa8e8"],
  emblem: [
    pane(
      [
        -16, 8, -40, -6, -30, -22, -66, -34, -54, -58, -78, -70, -30, -86, 40,
        -84, 80, -68, 58, -50, 68, -34, 30, -22, 36, -6, 16, 8,
      ],
      ["#7a94d8", "#94b4ec", "#6a80c8"],
      { cut: strips(1.35, 19), light: 1.05 },
    ),
    // It goes round and round.
    pane([-58, -62, 0, -56, 62, -66, 54, -54, 0, -44, -50, -50], "#d8f4ff", {
      light: 1.5,
      outer: 4,
    }),
    pane([-34, -24, 0, -20, 42, -30, 34, -16, 0, -9, -28, -14], "#d8f4ff", {
      light: 1.5,
      outer: 4,
    }),
    pane(
      [44, 26, 70, 20, 82, 34, 74, 54, 50, 60, 48, 48, 64, 42, 66, 34, 46, 38],
      "#f0c86a",
    ),
    pane(
      [-62, 6, 52, 6, 48, 38, 28, 64, 10, 72, -24, 72, -42, 62, -58, 36],
      ["#fff0c8", "#f4d890", "#ffe8b0"],
      { cut: strips(0, 38), light: 1.25 },
    ),
    pane([-58, 24, 50, 24, 48, 34, -56, 34], "#8a4ed8", {
      isSharp: true,
      outer: 3,
    }),
    pane([-58, 74, 48, 74, 34, 86, -44, 86], "#f0c86a"),
    pane(ellipse(48, -58, 11, 19), "#e8faff", { light: 1.4, outer: 4 }),
    pane(ellipse(46, -32, 28, 18), ["#ffd23e", DARK, "#ffd23e", DARK], {
      cut: strips(0, 11),
      inner: 1.5,
      light: 1.4,
      outer: 5,
    }),
  ],
}
