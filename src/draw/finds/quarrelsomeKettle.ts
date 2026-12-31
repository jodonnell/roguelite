import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** Red in the face it would be, if it weren't made of tin. */
export const quarrelsomeKettle: FindLook = {
  colors: ["#8af0e6", "#e8fffb", "#3fc4c0"],
  emblem: [
    pane(limb([44, 4, 66, -8, 76, -34], [20, 15, 12]), "#2f9fb0"),
    pane(limb([80, -48, 74, -66, 84, -84], [6, 12, 4]), "#f2fbff", {
      light: 1.3,
      outer: 5,
    }),
    pane(limb([62, -58, 52, -74, 60, -90], [4, 9, 3]), "#dff4ff", {
      light: 1.2,
      outer: 5,
    }),
    pane(
      limb([-52, -20, -58, -72, 0, -88, 44, -62, 40, -28], [8, 9, 9, 9, 8]),
      ["#ffc23e", "#e8a030"],
      { cut: strips(0, 40) },
    ),
    pane(
      [
        -64, 6, -50, -30, 0, -44, 46, -30, 60, 6, 52, 50, 26, 72, -30, 72, -56,
        50,
      ],
      ["#38b8c0", "#4fccd0", "#2fa4b4"],
      { cut: fan(-2, 20, 7) },
    ),
    pane(ellipse(-2, -38, 36, 12), ["#7fe4e0", "#62d4d4"], {
      cut: strips(0, 26),
    }),
    pane(ellipse(-2, -54, 9, 9), "#ffd45a"),
    pane([-40, 0, -8, 12, -12, 28, -30, 28, -42, 14], "#fff8e0", {
      light: 1.4,
      isSharp: true,
      outer: 6,
    }),
    pane([38, 0, 8, 12, 12, 28, 28, 28, 40, 14], "#fff8e0", {
      light: 1.4,
      isSharp: true,
      outer: 6,
    }),
    pane(ellipse(-20, 19, 5, 6), DARK, { light: 0.4, outer: 1 }),
    pane(ellipse(20, 19, 5, 6), DARK, { light: 0.4, outer: 1 }),
    pane([-22, 54, -8, 44, 0, 50, 10, 44, 24, 54, 0, 58], DARK, {
      light: 0.4,
      outer: 3,
    }),
  ],
}
