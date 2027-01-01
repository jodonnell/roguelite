import { line } from "@/src/draw/glass/brush"
import { bricks } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A pocket that isn't yours, and a wing that thinks otherwise. */
export const backPocket = emblem((cut) => {
  for (const [x, y] of [
    [-16, -20],
    [14, -24],
    [0, -32],
  ]) {
    cut(ellipse(x, y, 13, 13, 18), {
      colors: ["#ffd24a", "#ffe27a"],
      light: 1.2,
      cut: (px) => (px < x ? 0 : 1),
      lead: 4,
    })
  }
  cut([-34, -16, 34, -16, 33, 26, 0, 46, -33, 26], {
    colors: ["#8a5ad0", "#9c6ce0", "#7a4cbc"],
    light: 0.95,
    cut: bricks(24, 21, 3),
    strokes: [
      line([-29, 2, -28, 24, 0, 41, 28, 24, 29, 2], 2.4, { paint: "#ffe27a" }),
    ],
  })
  cut([-38, -20, 38, -20, 38, -6, 0, 8, -38, -6], {
    colors: ["#a87ae8", "#b48cf0"],
    light: 1,
    cut: (x) => (x < 0 ? 0 : 1),
    lead: 5,
    strokes: [line([-34, -9, 0, 3, 34, -9], 2.4, { paint: "#ffe27a" })],
  })
  cut(ellipse(0, -5, 6, 6, 10), {
    colors: ["#ffb93a"],
    light: 1.2,
    lead: 3,
  })
  // Three long feathers that reach in
  const wing = { colors: ["#1f2a4a", "#2c3a66"], light: 0.7, lead: 3.6 }
  cut(limb([48, -46, 34, -30, 22, -12], [7, 6, 2]), wing)
  cut(limb([50, -32, 38, -18, 27, -2], [6, 6, 2]), wing)
  cut(limb([50, -16, 42, -4, 32, 9], [5, 5, 2]), wing)
})
