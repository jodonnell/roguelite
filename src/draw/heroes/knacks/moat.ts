import type { MoatName } from "@/src/sim/heroes/knacks/boat/load"
import { along, between, line, ring, spot, wash } from "../../glass/brush"
import { lampEye } from "../../glass/gaze"
import type { Glass } from "../../glass/paintPart"

const GOLD = "#e8b43a"
const DEEP = "#2a1a68"
const SOLE = "#5a3a7a"

/** What comes up out of the moat, around its middle, as it flies to the right. */
export const MOAT_GLASS: Readonly<Record<MoatName, Glass>> = {
  // An old pike, who had thought that it was the one who fishes here.
  pike: [
    {
      points: [-28, -4, -46, -20, -56, -18, -48, 0, -56, 18, -46, 20, -28, 5],
      colors: ["#4a8a34"],
      outer: 4,
      painted: { deep: DEEP, high: "#d8f07a" },
    },
    {
      points: [-16, -10, -10, -26, 6, -24, 12, -11],
      colors: ["#4a8a34"],
      outer: 4,
      painted: { deep: DEEP, high: "#d8f07a" },
    },
    {
      points: [
        -36, 0, -18, -12, 8, -15, 32, -11, 58, -3, 61, 3, 44, 9, 14, 14, -16,
        11,
      ],
      colors: ["#8aa82e"],
      light: 1.15,
      outer: 4.5,
      painted: {
        deep: "#1a4a5a",
        high: "#f4ff9a",
        strokes: [
          wash([-26, 7, 10, 10, 46, 5], 7, 0.7, "#ffe8b0"),
          line([60, 2, 42, 3, 32, 0], 2.4),
          line([22, -11, 18, -1, 22, 9], 2.2, { strength: 0.7 }),
          ...along([-26, -3, 0, -7, 14, -7], 4, (x, y) =>
            spot(ring(x, y, 2.6, 1.8).slice(0, 24), "#f4ff9a"),
          ),
        ],
      },
    },
    ...lampEye(
      { x: 31, y: -7, size: 4.6, color: GOLD, high: "#fffbd0", inward: 1 },
      "angry",
    ),
  ],
  // A left one.
  boot: [
    {
      points: [-19, -26, 9, -26, 9, -4, 20, 2, 32, 5, 35, 19, -20, 19, -17, -4],
      colors: ["#a8622e"],
      light: 1.1,
      outer: 4.5,
      painted: {
        deep: "#5a1a48",
        high: "#ffc07a",
        strokes: [
          line([-16, 6, -4, 10, 6, 4, 14, 1], 2.2, { strength: 0.6 }),
          ...[-14, -7, 0].map((y) =>
            line([2, y, 11, y - 2], 2.6, { paint: GOLD }),
          ),
        ],
      },
    },
    {
      points: [-24, -34, 13, -34, 14, -22, -24, -21],
      colors: ["#e0a45a"],
      outer: 4,
      painted: { deep: "#7a2a48", high: "#fff0b0" },
    },
    {
      points: [-22, 17, 35, 17, 36, 25, -22, 26],
      colors: [SOLE],
      outer: 4,
      painted: { high: "#c89ae8" },
    },
  ],
  // Some knight went in head first.
  helmet: [
    {
      points: [
        -27, 20, -30, -2, -20, -22, 0, -30, 20, -22, 30, -2, 27, 20, 0, 24,
      ],
      colors: ["#8ea6d4"],
      light: 1.15,
      outer: 4.5,
      painted: {
        deep: DEEP,
        high: "#f0fbff",
        round: 16,
        strokes: [
          line([-2, -29, 6, -12, 6, 20], 2.4, { strength: 0.7 }),
          wash([-24, 12, -10, 20, 4, 18], 9, 0.55, "#3a9a5a"),
          ...between([12, 8, 14, 18], [24, 6, 24, 16], 3, (points) =>
            line(points, 2.4, { strength: 0.8 }),
          ),
        ],
      },
    },
    {
      points: [-6, -8, 27, -9, 30, 0, 26, 3, -4, 3],
      colors: ["#1a1648"],
      light: 0.5,
      outer: 3.5,
      painted: {},
    },
    {
      points: [-32, 17, 0, 21, 32, 17, 31, 26, 0, 30, -31, 26],
      colors: [GOLD],
      outer: 4,
      painted: { deep: "#7a2a5a", high: "#fff6a0" },
    },
  ],
}
