import { line, wash } from "@/src/draw/glass/brush"
import { lampEye } from "@/src/draw/glass/gaze"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const HOOKS = 9
const hooks = Array.from({ length: HOOKS }, (_, i) => {
  const way = (i / HOOKS) * Math.PI * 2 - 0.35
  const at = (far: number, turn: number) => [
    Math.cos(way + turn) * far,
    8 + Math.sin(way + turn) * far,
  ]
  return pane(
    limb(
      [...at(38, 0), ...at(66, 0), ...at(80, 0.16), ...at(70, 0.34)],
      [9, 6, 5, 3],
    ),
    i % 2 ? "#4cb46c" : "#6cd08a",
    { outer: 5, painted: { deep: "#0e4a50", high: "#e0ffb0", round: 6 } },
  )
})

/** It has found somebody, and won't hear of anything else. */
export const clingingSeed: FindLook = {
  colors: ["#ffe08a", "#fff8dc", "#6cd08a"],
  emblem: [
    ...hooks,
    pane(ellipse(0, 8, 50, 48), "#ffd672", {
      light: 1.3,
      painted: {
        deep: "#a8582c",
        high: "#fffbe0",
        round: 34,
        hatch: 0.1,
        strokes: [
          wash([-34, 28, -4, 46, 30, 32], 14, 0.3),
          line([-12, 30, 2, 36, 18, 28], 4),
          wash([-28, 24, -20, 25], 9, 0.4, "#f08a60"),
          wash([28, 20, 34, 18], 9, 0.4, "#f08a60"),
        ],
      },
    }),
    ...lampEye(
      { x: -16, y: 8, size: 11, color: "#a8f03a", high: "#fbffd0", inward: 1 },
      "sly",
    ),
    ...lampEye(
      { x: 18, y: 6, size: 11, color: "#a8f03a", high: "#fbffd0", inward: -1 },
      "sly",
    ),
  ],
}
