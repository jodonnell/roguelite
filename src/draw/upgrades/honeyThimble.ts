import { bricks } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import type { Emblem } from "./emblem"

/** A thimble, filled to the brim with honey, and a little over it. */
export const honeyThimble: Emblem = {
  feather: ["#d8c43a", "#e8d654", "#c0a82e"],
  draw(cut) {
    cut([-31, -22, 31, -22, 24, 34, 14, 45, -14, 45, -24, 34], {
      colors: ["#c4d0e4", "#dfe8f6", "#a8b6d0"],
      light: 0.95,
      cut: bricks(18, 15, 4),
      inner: 2.2,
    })
    cut(
      [
        -37, -28, -20, -38, 0, -41, 20, -38, 37, -28, 34, -14, 26, -12, 24, 6,
        17, 12, 11, 4, 9, -11, -3, -11, -6, 20, -13, 27, -20, 18, -20, -11, -34,
        -15,
      ],
      {
        colors: ["#ffb01e", "#ffc440", "#f59a16"],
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
  },
}
