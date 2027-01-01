import { line, spot, wash } from "../../glass/brush"
import type { Glass } from "../../glass/paintPart"
import { oval } from "../../things/shapes"

const WOOD = { deep: "#7a3040", high: "#fff0c0" }

/** One end of it, as it rolls: its rings, and the peg that it turns on. */
export const pinEnd: Glass = [
  {
    points: oval(0, 0, 50, 50, 20),
    colors: ["#e8ae62"],
    light: 1.15,
    outer: 7,
    painted: {
      ...WOOD,
      round: 15,
      strokes: [
        spot(oval(0, 0, 36, 36, 18), "#c27c46", { soft: 2 }),
        spot(oval(0, 0, 30, 30, 18), "#f0c078", { soft: 2 }),
        line([0, -46, 4, -34, 0, -24], 4),
        line([40, 20, 30, 16, 22, 10], 4),
        line([-42, 16, -30, 12, -22, 12], 4),
        wash([-30, -26, -8, -40, 18, -38], 8, 0.55, "light"),
      ],
    },
  },
  {
    points: oval(0, 0, 17, 17, 12),
    colors: ["#5f7fd0"],
    light: 1.15,
    outer: 5,
    painted: {
      deep: "#1c1a5c",
      high: "#c8dcff",
      round: 7,
      strokes: [spot(oval(0, 0, 5), "#1c1450")],
    },
  },
]
