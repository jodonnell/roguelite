import { EYE_LIGHT, lampEye } from "@/src/draw/glass/gaze"
import { shards, strips } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** One of them has got its lid off. */
export const pickledBees: FindLook = {
  colors: ["#ffd23e", "#fff4c0", "#a8d85a"],
  emblem: [
    pane(
      [
        -58, -14, -22, -22, 14, -14, 24, 4, 22, 66, 8, 80, -52, 80, -66, 66,
        -68, 4,
      ],
      ["#a8d060", "#b8dc74", "#98c050"],
      { cut: shards(30, 7), light: 1 },
    ),
    pane([-60, -34, 16, -34, 18, -12, -62, -12], ["#d8e0ec", "#b8c4d8"], {
      isSharp: true,
      cut: strips(0, 26),
    }),
    pane(ellipse(-38, 28, 13, 10), ["#ffd23e", DARK], {
      cut: strips(0, 9),
      inner: 2,
      outer: 5,
    }),
    pane(ellipse(-6, 54, 13, 10), ["#ffd23e", DARK], {
      cut: strips(0, 9),
      inner: 2,
      outer: 5,
    }),
    pane(ellipse(26, -66, 13, 22), "#e8faff", { light: 1.4, outer: 5 }),
    pane(ellipse(48, -68, 13, 22), "#e8faff", { light: 1.4, outer: 5 }),
    pane(
      [80, -22, 66, -2, 40, 4, 10, -6, 2, -26, 14, -44, 44, -50, 70, -42],
      ["#ffd23e", "#ffc42e"],
      { light: 1.3 },
    ),
    pane([24, -48, 36, -50, 36, 3, 24, 1], "#3a2430", {
      light: 0.5,
      isSharp: true,
      outer: 3,
    }),
    pane([-10, -38, 8, -44, 4, -30], "#e8e0f0", { isSharp: true, outer: 4 }),
    ...lampEye(
      {
        x: 59,
        y: -24,
        size: 9,
        color: EYE_LIGHT,
        high: "#fff8c0",
        dark: DARK,
        inward: 1,
      },
      "angry",
    ),
  ],
}
