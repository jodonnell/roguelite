import { line, ring, spot, wash } from "@/src/draw/glass/brush"
import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A sack of flour with a hole in it, and a spark that has found that out. */
export const leakySack = emblem((cut) => {
  // What has run out of it already
  cut([8, 46, 12, 34, 24, 30, 31, 20, 41, 27, 49, 36, 47, 46], {
    colors: ["#fff8ea", "#f0e4ff"],
    light: 1.2,
    lead: 3.6,
    cut: strips(0.4, 14),
    isSoft: true,
    strokes: [wash([18, 42, 42, 40], 6, 0.4)],
  })
  cut(
    [
      -20, -24, -2, -20, 15, -25, 20, -8, 27, 12, 24, 36, 12, 46, -26, 46, -40,
      34, -41, 10, -30, -8,
    ],
    {
      colors: ["#e2bc7c", "#f0d09a", "#cfa462"],
      light: 1,
      cut: fan(-4, -40, 22),
      isSoft: true,
      strokes: [
        line([-18, -10, -29, 10, -28, 30], 2.8),
        line([9, -10, 16, 8, 14, 20], 2.8),
        // An ear of wheat, as on every sack of his
        line([-11, 36, -10, 8], 2.8, { paint: "#a8641c" }),
        ...[12, 19, 26].flatMap((y) => [
          line([-10, y + 5, -18, y - 1], 3.4, { paint: "#a8641c" }),
          line([-10, y + 5, -2, y - 1], 3.4, { paint: "#a8641c" }),
        ]),
      ],
    },
  )
  // The hole, and the flour in it
  cut([12, 20, 21, 13, 28, 19, 24, 30, 14, 30], {
    colors: ["#fffdf4"],
    light: 1.3,
    lead: 3.4,
  })
  cut([-24, -42, -13, -36, -3, -45, 7, -37, 19, -42, 14, -23, -19, -22], {
    colors: ["#f0d09a", "#e2bc7c"],
    light: 1.1,
    cut: fan(-3, -14, 14),
  })
  cut(limb([-20, -22, -3, -18, 15, -23], [4, 4, 4]), {
    colors: ["#4a8ad8"],
    light: 1.1,
    lead: 3.6,
  })
  // A spark
  cut(
    [
      34, -22, 38, -9, 49, -8, 40, 0, 43, 12, 33, 5, 24, 10, 27, -1, 20, -9, 30,
      -10,
    ],
    {
      colors: ["#ffb02e", "#ffd45a"],
      light: 1.3,
      cut: fan(34, -2, 5),
      lead: 3.4,
    },
  )
  cut(ellipse(34, -2, 4.5, 4.5, 10), {
    colors: ["#fffbe0"],
    light: 1.5,
    lead: 0,
    strokes: [spot(ring(34, -2, 2), "#ffffff")],
  })
})
