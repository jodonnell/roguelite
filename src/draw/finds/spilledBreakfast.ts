import { ellipse } from "@/src/draw/glass/shapes"
import { shards } from "@/src/draw/glass/cuts"
import { type FindLook, pane } from "./look"

/** It has landed as toast does, and it was a lot of honey. */
export const spilledBreakfast: FindLook = {
  colors: ["#ffb52a", "#fff2b8", "#e88a24"],
  emblem: [
    // It stands on its corner still, and won't for long.
    pane(
      [
        -50, 34, -58, -22, -72, -40, -62, -66, -34, -74, -8, -68, 20, -78, 44,
        -66, 46, -42, 30, -26, 34, 32,
      ],
      ["#c8803c", "#b87034"],
      { cut: shards(60, 3), light: 1 },
    ),
    pane(
      [
        -40, 30, -44, -24, -56, -42, -48, -56, -30, -60, -6, -54, 18, -62, 32,
        -54, 32, -42, 18, -28, 22, 30,
      ],
      "#ffe0a0",
      { light: 1.3, outer: 4 },
    ),
    pane(
      [
        -34, 36, -36, -14, -40, -38, -20, -46, 4, -42, 20, -46, 20, -34, 8, -22,
        10, -2, 16, 10, 12, 36,
      ],
      "#ffb52a",
      { light: 1.5, outer: 4 },
    ),
    // All the rest of the jar.
    pane(
      [
        -88, 58, -70, 38, -40, 34, -8, 26, 24, 34, 52, 30, 80, 44, 88, 62, 62,
        76, 20, 80, -30, 82, -70, 76,
      ],
      ["#ffb52a", "#ffc84a", "#f09a24"],
      { cut: shards(44, 5), light: 1.35 },
    ),
    pane(ellipse(-44, 54, 15, 5), "#fff6d0", { light: 1.6, outer: 0 }),
    pane(ellipse(72, 6, 9, 12), "#ffc84a", { light: 1.5, outer: 5 }),
  ],
}
