import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** It has just gone through, and the smaller half hasn't noticed yet. */
export const cheeseWire: FindLook = {
  colors: ["#fff2b8", "#ffffff", "#d8e6ff"],
  emblem: [
    // The half that is still standing.
    pane([-74, 74, -74, 6, -4, -52, 6, 74], ["#f0b840", "#ffcf5c"], {
      light: 1.05,
      painted: { deep: "#a8582a", high: "#fff0b0", round: 16 },
    }),
    pane([-74, 6, -4, -52, 2, -36, -70, 22], "#ffe9a0", {
      outer: 4,
      light: 1.2,
    }),
    ...[
      [-46, 48, 13],
      [-22, 14, 9],
      [-14, 56, 6],
    ].map(([x, y, size]) =>
      pane(ellipse(x, y, size, size * 0.9), DARK, { light: 0.6, outer: 3 }),
    ),
    // And the slice, which leans away.
    pane([24, 78, 18, -44, 44, -58, 78, 66], ["#ffcf5c", "#f0b840"], {
      light: 1.15,
      painted: { deep: "#a8582a", high: "#fff0b0", round: 14 },
    }),
    pane(ellipse(48, 30, 9, 10), DARK, { light: 0.6, outer: 3 }),
    // The wire, from one handle to the other.
    pane(limb([-56, -72, 10, -8, 62, 82], [4, 4, 4]), "#f4f8ff", {
      light: 1.7,
      outer: 4,
    }),
    pane(limb([-78, -56, -36, -86], [9, 9]), "#9c6cf0", { outer: 6 }),
    pane(limb([42, 92, 84, 68], [9, 9]), "#9c6cf0", { outer: 6 }),
  ],
}
