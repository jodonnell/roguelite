import { strips } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** The dish is warm already, and one slice is gone. */
export const hotButter: FindLook = {
  colors: ["#ffe27a", "#fff6c8", "#ffb93a"],
  emblem: [
    // A small green fire, as all fire is here.
    pane(
      [-20, 88, -30, 70, -12, 48, -6, 60, 6, 42, 16, 60, 28, 70, 18, 88],
      ["#8ee05c", "#c4f78a"],
      { cut: strips(0, 18), light: 1.35 },
    ),
    pane([-84, 30, 84, 30, 62, 56, -62, 56], ["#2fa4a8", "#48c4c0"], {
      cut: strips(0, 36),
    }),
    pane(
      [
        -58, -28, 40, -28, 40, 30, 28, 30, 26, 46, 14, 46, 12, 32, -22, 32, -25,
        52, -38, 52, -40, 32, -58, 30,
      ],
      ["#ffd94e", "#ffe474", "#ffcf3a"],
      { cut: strips(0, 34), light: 1.2 },
    ),
    pane([-58, -28, -34, -52, 60, -52, 40, -28], ["#fff3b0", "#ffeb94"], {
      cut: strips(0.5, 34),
      light: 1.35,
    }),
    pane([40, -28, 60, -52, 62, 6, 40, 30], "#f0a838"),
    pane([66, 4, 82, -14, 88, 22, 70, 32], "#ffe474", { light: 1.25 }),
    // One wisp of steam.
    pane(
      [-8, -58, -20, -70, -8, -80, -14, -92, 4, -80, -4, -70, 4, -58],
      "#eefcff",
      { light: 1.35, outer: 5 },
    ),
    pane(ellipse(-38, -14, 9, 5), "#fffbe0", { light: 1.5, outer: 0 }),
  ],
}
