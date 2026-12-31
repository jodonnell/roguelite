import type { Glass } from "../../../glass/paintPart"
import { oval } from "../../faces"

/** Her yarn is orchid and cream. It is never red, as that is for danger. */
export const YARN = "#ff72d6"
const YARNS = [YARN, "#ea55c0", "#ff96e2"]
export const CREAM = "#fff0fa"
export const YARN_LIGHT = [YARN, CREAM, "#ffb0ea"]

/** A ball of yarn around 0, 0, wound this way and that. */
export const ball: Glass = [
  {
    points: oval(0, 0, 25),
    colors: [...YARNS, "#ffc4f0"],
    light: 1.45,
    outer: 4.5,
    inner: 2.4,
    cut: (x, y) =>
      x + y * 0.5 > -4
        ? Math.floor((Math.hypot(x - 26, y + 20) + 3) / 10)
        : 7 + Math.floor((Math.hypot(x + 24, y - 26) + 1) / 10),
  },
]

/** A knitting needle that points right, with its tip at 0, 0. */
export const needleGlass: Glass = [
  {
    points: [-88, -4, -16, -4, 2, 0, -16, 4, -88, 4],
    colors: ["#ffb040", "#ffd070"],
    isSharp: true,
    light: 1.4,
    outer: 3.5,
    cut: (x) => Math.floor(x / 30),
  },
  { points: oval(-91, 0, 9.5), colors: [YARN], light: 1.3, outer: 4 },
]
