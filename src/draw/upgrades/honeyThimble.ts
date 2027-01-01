import { line, ring, spot } from "@/src/draw/glass/brush"
import { bricks } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A thimble, filled to the brim with honey, and a little over it. */
export const honeyThimble = emblem((cut) => {
  cut([-31, -22, 31, -22, 24, 34, 14, 45, -14, 45, -24, 34], {
    colors: ["#c4d0e4", "#dfe8f6", "#a8b6d0"],
    light: 0.95,
    cut: bricks(18, 15, 4),
    inner: 2.2,
    strokes: [
      [-19, 10],
      [5, 22],
      [18, 12],
      [-7, 33],
      [12, 36],
    ].map(([x, y]) => spot(ring(x, y, 2.6), "#5a6a94")),
  })
  cut(
    [
      -37, -28, -20, -38, 0, -41, 20, -38, 37, -28, 34, -14, 26, -12, 24, 6, 17,
      12, 11, 4, 9, -11, -3, -11, -6, 20, -13, 27, -20, 18, -20, -11, -34, -15,
    ],
    {
      colors: ["#ffb01e", "#ffc440", "#f59a16"],
      strokes: [
        line([-31, -25, -14, -34, 8, -35], 3.6, { paint: "#fff6c8" }),
        line([-15, -6, -16, 8, -14, 18], 3, { paint: "#fff0a8" }),
        line([17, -8, 18, 4], 2.8, { paint: "#fff0a8" }),
      ],
      light: 1.15,
      cut: (x, y) => (y < -18 ? (x < 0 ? 0 : 1) : x < -4 ? 2 : 3),
      isSoft: true,
    },
  )
  cut(ellipse(-15, 42, 6, 8, 12), {
    colors: ["#ffb01e"],
    light: 1.15,
    lead: 3.6,
  })
})
