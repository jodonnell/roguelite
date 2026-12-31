import { lampEye } from "@/src/draw/glass/gaze"
import { strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** It has put on a hat for it. */
export const wormWithAmbitions: FindLook = {
  colors: ["#ffd45e", "#fff4c0", "#f09ad8"],
  emblem: [
    // The hook, which it wears as others wear a chair.
    pane(
      limb(
        [44, -84, 46, -30, 44, 26, 18, 66, -24, 62, -44, 30],
        [7, 8, 9, 10, 9, 4],
      ),
      ["#ffc23e", "#ffd96a"],
      { light: 1.3, cut: strips(0.6, 40) },
    ),
    pane([-58, 40, -44, 8, -24, 34, -40, 34], "#ffe28a", {
      isSharp: true,
      light: 1.4,
      outer: 6,
    }),
    pane(
      limb([72, 34, 44, 48, 12, 30, -4, 2, -8, -26], [9, 17, 20, 20, 19]),
      ["#f0a0d0", "#e080c0", "#f8b8dc"],
      {
        light: 1.25,
        cut: strips(0.75, 22),
        painted: { deep: "#6a2a88", high: "#ffe0c8", round: 14 },
      },
    ),
    ...lampEye(
      { x: 2, y: -26, size: 7, color: "#ffb01e", high: "#fffbd0", inward: 1 },
      "sly",
    ),
    pane([-38, -50, 22, -54, 24, -43, -36, -39], "#3a5ac8", { outer: 6 }),
    pane([-26, -52, -28, -86, 8, -90, 12, -55], ["#4a6ae0", "#5c7cf0"], {
      cut: strips(1.5, 20),
    }),
  ],
}
