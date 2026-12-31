import { line, ring, wash } from "./glass/brush"
import { lampEye, type Look } from "./glass/gaze"
import type { Glass } from "./glass/paintPart"

/*
 * The little ones of the weigh house, which are weights as he is, and mean well. They
 * fly at the hero, lie in the pans, and ride on his shoulders.
 */

const NIGHT = "#1a0a2c"
const EYE = { size: 5.4, color: "#ffc23a", high: "#fff8c0", dark: NIGHT }

const known = new Map<Look, Glass>()
/** An ounce: 40 wide and 42 high, with its middle at 0, 0. It is the same one each time. */
export const ounce = (look: Look): Glass => {
  const made = known.get(look) ?? paintOunce(look)
  known.set(look, made)
  return made
}

const paintOunce = (look: Look): Glass => [
  {
    points: ring(0, -19, 9, 8).slice(0, 24),
    colors: ["#b8661e"],
    outer: 4,
    painted: { deep: "#5a1c4a", high: "#ffd070" },
  },
  {
    points: ring(0, -19, 3.6, 3.2).slice(0, 24),
    colors: [NIGHT],
    light: 0.4,
    outer: 0,
    painted: {},
  },
  {
    points: [
      -19, 19, -21, 10, -15, -9, -9, -14, 9, -14, 15, -9, 21, 10, 19, 19, 0, 21,
    ],
    colors: ["#eaa632"],
    light: 1.25,
    outer: 5,
    painted: {
      deep: "#8a2f4c",
      high: "#fff0a0",
      round: 12,
      strokes: [
        wash([-14, 14, 0, 16, 14, 14], 5, 0.4),
        line([-4, 9, 0, 7.5, 4, 9], 2.2),
      ],
    },
  },
  ...lampEye({ ...EYE, x: -6.6, y: -0.5, inward: 1 }, look),
  ...lampEye({ ...EYE, x: 6.6, y: -0.5, inward: -1 }, look),
]
