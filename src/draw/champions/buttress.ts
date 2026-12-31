import { along, between, line, spot, wash } from "../glass/brush"
import { dress, GOLD } from "./dress"

const GREEN = "#3a9c84"
const GREEN_DEEP = "#1c4a7c"
const GREEN_HIGH = "#c4ffc8"
const STONE = "#c8bce0"

const bright = { deep: "#a04a34", high: "#fff4b0" }

/** So old that its copper is green. It wears the top of a tower. */
export const buttress = dress("buttress", {
  crown: "crown",
  colors: {
    "#d87a36": GREEN,
    "#7c2648": GREEN_DEEP,
    "#ffc67c": GREEN_HIGH,
    "#5a1c48": "#143a5c",
    "#5a72b8": "#8a5ac0",
    "#28206c": "#34126c",
    "#b8dcff": "#f0c8ff",
    "#d4ecff": GOLD,
  },
  parts: {
    beard: {
      on: "head",
      at: [18, 32],
      late: 0.55,
      hangs: true,
      isBehind: true,
      glass: [
        {
          points: [-18, -10, 20, -10, 18, 12, 8, 34, 0, 56, -10, 36, -18, 14],
          colors: ["#f4e6cc"],
          light: 1.1,
          outer: 6,
          painted: {
            deep: "#8a5a90",
            high: "#fffdec",
            strokes: between(
              [-12, -6, -12, 20, -2, 50],
              [14, -6, 12, 20, 1, 50],
              4,
              (points) => line(points, 2.8, { paint: "#8a5a90" }),
            ),
          },
        },
        {
          points: [-15, 21, 0, 25, 16, 21, 13, 32, 0, 36, -12, 32],
          colors: [GOLD],
          light: 1.3,
          outer: 4,
          painted: bright,
        },
      ],
    },
    crown: {
      on: "head",
      at: [12, -34],
      late: 0.06,
      hops: 0.15,
      glass: [
        {
          points: [
            -25, 0, -23, -26, -31, -31, -31, -50, -17, -50, -17, -40, -7, -40,
            -7, -50, 7, -50, 7, -40, 17, -40, 17, -50, 31, -50, 31, -31, 23,
            -26, 25, 0,
          ],
          colors: [STONE],
          isSharp: true,
          light: 1.16,
          outer: 6,
          painted: {
            deep: "#4a2a88",
            high: "#fff6f0",
            round: 14,
            strokes: [
              line([-26, -28, 0, -25, 26, -28], 3, { width: [3] }),
              // A few of its stones.
              ...along([-20, -8, 20, -8], 3, (x, y, _, i) =>
                line([x - 7, y - (i % 2) * 8, x + 6, y - (i % 2) * 8], 2.4, {
                  strength: 0.6,
                }),
              ),
            ],
          },
        },
        {
          // Somebody is still at home.
          points: [-7, -6, -7, -18, 0, -27, 7, -18, 7, -6],
          colors: ["#ffb42e"],
          isSharp: true,
          light: 1.8,
          outer: 3.4,
          painted: {
            deep: "#ff7a1e",
            high: "#fff6b0",
            strokes: [
              wash([0, -8, 0, -14], 7, 0.8, "#fff6b0"),
              spot([-1, -28, 1, -28, 1, -4, -1, -4], "ink"),
            ],
          },
        },
      ],
    },
  },
  poses: {
    rest: { pose: { crown: { turn: 0.25, x: 5 } } },
  },
  fits: 0.94,
  glow: { color: "#2a7a6a", floor: "#7ae0b0" },
  splinters: [GREEN, STONE, GREEN_HIGH, GOLD, "#8a5ac0"],
})
