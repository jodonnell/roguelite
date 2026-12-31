import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane, starOf } from "./look"

/** A striped roof, a pole, and one horse that has been round before. */
export const carouselTicket: FindLook = {
  colors: ["#ffd86a", "#fff4d8", "#8ac8ff"],
  pops: 34,
  emblem: [
    pane(limb([0, -40, 0, 84], [6, 6]), ["#ffe9a0", "#f0a848"], {
      cut: strips(0.7, 15),
      light: 1.3,
      outer: 5,
    }),
    // The horse, from its tail to its nose.
    pane(
      [
        -58, 2, -34, 10, 0, 12, 14, -4, 24, -24, 38, -14, 62, 0, 58, 14, 40, 12,
        30, 38, 48, 50, 38, 62, 18, 44, -18, 44, -34, 66, -46, 58, -34, 40, -40,
        22, -60, 24, -68, 12,
      ],
      ["#fff4dc", "#ffe2b8", "#f8d0a0"],
      { cut: strips(0.5, 34), light: 1.25, outer: 6 },
    ),
    pane([2, -8, 18, -30, 24, -18, 14, 4, 2, 14], "#5a8ae8", { outer: 4 }),
    pane([-22, 8, 10, 10, 12, 32, -6, 38, -24, 30], "#4a78e0", {
      light: 1.2,
      outer: 4,
    }),
    pane(ellipse(40, -1, 3.6, 4), "#3a2050", { light: 0.4, outer: 0 }),
    // The roof, and what hangs from it.
    pane(
      [-82, -44, -40, -74, 0, -88, 40, -74, 82, -44],
      ["#4a78e0", "#fff0cc"],
      { isSharp: true, cut: strips(0, 24), light: 1.25 },
    ),
    pane(
      [
        -84, -46, 84, -46, 80, -28, 62, -20, 44, -30, 22, -18, 0, -30, -22, -18,
        -44, -30, -62, -20, -80, -28,
      ],
      ["#ffd060", "#ffe08a"],
      { cut: strips(0, 42), light: 1.3 },
    ),
    pane(starOf(0, -86, 13, 6, 5), "#fff0a8", {
      isSharp: true,
      light: 1.5,
      outer: 4,
    }),
  ],
}
