import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane, starOf } from "./look"

const SHOE = [
  -26, 44, -50, 14, -48, -28, -22, -58, 14, -60, 42, -34, 48, 8, 26, 42, 8, 32,
  24, 4, 20, -20, 4, -34, -14, -32, -26, -14, -26, 10, -8, 34,
]
const NAILS = [
  [-37, -8],
  [-24, -40],
  [11, -46],
  [33, -20],
]

/** It hovers over a cloud, as it has since that storm. */
export const weathervaneShoe: FindLook = {
  colors: ["#d8f0ff", "#ffffff", "#ffe08a"],
  pops: 30,
  emblem: [
    // The arrow that it broke off with.
    pane(limb([-84, 6, 58, -26], [5, 5]), "#b88a5a", { outer: 6 }),
    pane([50, -44, 90, -34, 58, -6], "#ffd060", {
      isSharp: true,
      light: 1.35,
    }),
    pane([-88, -12, -62, -16, -58, 12, -84, 24, -76, 6], "#ffd060", {
      isSharp: true,
      light: 1.25,
    }),
    pane(SHOE, ["#ffd45a", "#ffe690", "#f0b440"], {
      cut: fan(0, -6, 7),
      light: 1.35,
    }),
    ...NAILS.map(([x, y]) =>
      pane(ellipse(x, y, 4.5, 4.5), DARK, { light: 0.4, outer: 0 }),
    ),
    pane(
      [
        -72, 66, -64, 44, -42, 42, -28, 30, -4, 40, 14, 32, 34, 44, 60, 46, 74,
        66, 56, 82, 20, 78, -8, 86, -40, 78, -60, 82,
      ],
      ["#d8f0ff", "#f4fbff", "#b8dcf8"],
      { cut: strips(0.4, 38), light: 1.25 },
    ),
    pane(starOf(62, 18, 13, 5, 4), "#ffffff", {
      isSharp: true,
      light: 1.5,
      outer: 4,
    }),
  ],
}
