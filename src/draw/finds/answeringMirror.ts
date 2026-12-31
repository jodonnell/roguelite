import { along, line, ring, spot, wash } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { lampEye } from "@/src/draw/glass/gaze"
import type { Glass } from "@/src/draw/glass/paintPart"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** A hand mirror that has just thought of something to say. */
const mirror: Glass = [
  pane(limb([0, 44, 2, 66, 0, 88], [7, 9, 6]), ["#b06a9c"], {
    painted: { deep: "#54246c", high: "#ffd8ec", round: 8 },
  }),
  pane(ellipse(0, -18, 56, 68), ["#c87ab0", "#d88cc0", "#b86aa4"], {
    cut: fan(0, -18, 9),
    painted: {
      deep: "#5c2a78",
      high: "#ffe0f0",
      round: 12,
      strokes: along(ring(0, -18, 49, 61), 18, (x, y) =>
        spot(ring(x, y, 3), "#ffe9c0", { strength: 0.7 }),
      ),
    },
  }),
  pane(ellipse(0, -18, 41, 53), ["#a8dcf4", "#c4ecff", "#94ccec"], {
    light: 1.35,
    cut: (x, y) => (x * 0.8 + y > 12 ? 1 : 0) + (x * 0.8 + y > -46 ? 2 : 0),
    painted: {
      deep: "#4c68b8",
      high: "#fcffff",
      round: 26,
      strokes: [
        wash([-26, -44, -10, -58, 8, -62], 8, 0.6, "light"),
        line([-20, 6, -4, 16, 12, 14, 26, -2], 4.5, { paint: "#35285c" }),
        line([24, -7, 30, -4, 29, 3], 3, { paint: "#35285c" }),
      ],
    },
  }),
  ...lampEye(
    {
      x: -16,
      y: -26,
      size: 9,
      color: "#ffc84a",
      high: "#fff4c0",
      inward: 1,
      dark: "#4a5ca8",
    },
    "sly",
  ),
  ...lampEye(
    {
      x: 17,
      y: -26,
      size: 9,
      color: "#ffc84a",
      high: "#fff4c0",
      inward: -1,
      dark: "#4a5ca8",
    },
    "sly",
  ),
]

export const answeringMirror: FindLook = {
  colors: ["#c4ecff", "#ffffff", "#ff9ad0"],
  emblem: mirror,
}
