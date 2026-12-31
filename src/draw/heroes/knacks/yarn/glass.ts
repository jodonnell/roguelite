import { between, line } from "../../../glass/brush"
import type { Glass } from "../../../glass/paintPart"
import { oval } from "../../faces"

/** Her yarn is orchid and cream. It is never red, as that is for danger. */
export const YARN = "#ff72d6"
/** The same in the shade and in the light. */
export const YARN_DEEP = "#8a2a98"
export const YARN_HIGH = "#ffc8f0"
export const CREAM = "#fff0fa"
export const YARN_LIGHT = [YARN, CREAM, "#ffb0ea"]

/** A ball of yarn around 0, 0, wound this way and that. */
export const ball: Glass = [
  {
    points: oval(0, 0, 25),
    colors: [YARN],
    light: 1.35,
    outer: 4.5,
    painted: {
      deep: YARN_DEEP,
      high: YARN_HIGH,
      strokes: between(
        [-25, -6, -14, -20, 6, -25],
        [-14, 22, 4, 6, 25, 2],
        8,
        (points, i) => line(points, i % 3 ? 1.5 : 2.4, { strength: 0.6 }),
      ),
    },
  },
  {
    points: [-3, -25, 12, -22, 23, -9, 24, 8, 12, 22, 9, 6, 2, -10],
    colors: ["#ff96e2"],
    light: 1.45,
    outer: 2.8,
    painted: {
      deep: YARN_DEEP,
      high: CREAM,
      round: 9,
      strokes: between(
        [0, -22, 12, -2, 14, 18],
        [13, -20, 22, -4, 20, 12],
        4,
        (points) => line(points, 1.6, { strength: 0.6 }),
      ),
    },
  },
]

/** A knitting needle that points right, with its tip at 0, 0. */
export const needleGlass: Glass = [
  {
    points: [-88, -4, -16, -4, 2, 0, -16, 4, -88, 4],
    colors: ["#ffc648"],
    isSharp: true,
    light: 1.35,
    outer: 3.5,
    painted: { deep: "#a8582a", high: "#fff0b0" },
  },
  {
    points: oval(-91, 0, 9.5),
    colors: [YARN],
    light: 1.3,
    outer: 4,
    painted: { deep: YARN_DEEP, high: YARN_HIGH },
  },
]
