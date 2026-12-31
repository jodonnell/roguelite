import type { MoatName } from "@/src/sim/heroes/knacks/boat/load"
import type { Glass } from "../../glass/paintPart"

const OLIVE = ["#a8c23c", "#8bab34", "#c6d65a"]
const BELLY = "#f2ecc0"
const LEATHER = ["#a2683a", "#8a5530"]
const IRON = ["#8f9fc4", "#7384ad", "#b4c2de"]
const GOLD = "#ffcf4a"

/** What comes up out of the moat, around its middle, as it flies to the right. */
export const MOAT_GLASS: Readonly<Record<MoatName, Glass>> = {
  // An old pike, who had thought he was the one that fishes here.
  pike: [
    {
      points: [-30, 0, -54, -17, -47, 0, -54, 17],
      colors: [OLIVE[1]],
      outer: 4,
    },
    {
      points: [-14, -12, 4, -25, 14, -13],
      colors: [OLIVE[2]],
      outer: 4,
    },
    {
      points: [
        -34, 0, -16, -12, 14, -15, 38, -9, 57, -2, 40, 8, 12, 14, -16, 11,
      ],
      colors: [OLIVE[0], BELLY, OLIVE[2]],
      light: 1.15,
      cut: (x, y) => (x > 20 ? 2 : y > 3 ? 1 : 0),
    },
    { points: [26, -8, 32, -11, 37, -7, 32, -3], colors: [GOLD], outer: 3 },
  ],
  // A left one.
  boot: [
    {
      points: [-19, -27, 8, -27, 10, -2, 30, 4, 33, 20, -20, 20, -16, -4],
      colors: [LEATHER[0], LEATHER[1]],
      light: 1.1,
      cut: (_, y) => (y > 4 ? 1 : 0),
    },
    { points: [-24, -33, 13, -33, 13, -22, -24, -22], colors: ["#d9a45c"] },
    { points: [-22, 17, 34, 17, 34, 25, -22, 25], colors: ["#5d4a7a"] },
  ],
  // Some knight went in head first.
  helmet: [
    {
      points: [
        -27, 22, -29, -4, -18, -23, 2, -29, 20, -21, 29, -3, 27, 22, 0, 26,
      ],
      colors: IRON,
      light: 1.15,
      cut: (x) => (x < -8 ? 1 : x < 12 ? 0 : 2),
    },
    {
      points: [-4, -5, 27, -7, 27, 3, -4, 4],
      colors: ["#2b2433"],
      light: 0.4,
      outer: 3.5,
    },
    {
      points: [-31, 17, 31, 17, 31, 26, -31, 26],
      colors: [GOLD],
      outer: 4,
    },
  ],
}
