import { along, between, line, spot, wash } from "../glass/brush"
import { overshoot } from "../pose"
import { dress, GOLD } from "./dress"

const GREEN = "#3a9c84"
const GREEN_DEEP = "#1c4a7c"
const GREEN_HIGH = "#c4ffc8"
const STONE = "#c8bce0"

const bright = { deep: "#a04a34", high: "#fff4b0" }

/** So old that its copper is green. A tower has been built on its back. */
export const buttress = dress("buttress", {
  crown: "crown",
  fits: 0.96,
  colors: {
    "#8ea4dc": GREEN,
    "#3a2c82": GREEN_DEEP,
    "#e2f0ff": GREEN_HIGH,
    "#3c3484": "#143a5c",
    // Its horns have been gilded.
    "#c8cce8": GOLD,
    "#5a4a96": "#a04a34",
    "#ffffff": "#fff4b0",
    "#7cc05a": "#8a5ac0",
    "#1e5a62": "#34126c",
    "#e4f88a": "#f0c8ff",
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
          points: [-15, -8, 17, -8, 14, 12, 7, 26, 0, 38, -8, 26, -14, 12],
          colors: ["#f4e6cc"],
          light: 1.1,
          outer: 6,
          painted: {
            deep: "#8a5a90",
            high: "#fffdec",
            strokes: between(
              [-10, -6, -9, 14, -2, 32],
              [12, -6, 9, 14, 1, 32],
              4,
              (points) => line(points, 2.8, { paint: "#8a5a90" }),
            ),
          },
        },
        {
          points: [-13, 12, 0, 15, 14, 12, 11, 21, 0, 24, -10, 21],
          colors: [GOLD],
          light: 1.3,
          outer: 4,
          painted: bright,
        },
      ],
    },
    crown: {
      on: "body",
      at: [14, -46],
      late: 0.06,
      hops: 0.15,
      glass: [
        {
          points: [
            -25, 4, -23, -20, -31, -25, -31, -42, -17, -42, -17, -33, -7, -33,
            -7, -42, 7, -42, 7, -33, 17, -33, 17, -42, 31, -42, 31, -25, 23,
            -20, 25, 4,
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
    "idle hail": {
      pose: {
        all: { turn: 0.03, tall: -0.04 },
        neck: { x: -18, turn: 0.1 },
        head: { x: -8, turn: 0.24 },
        brow: { y: -5 },
        crown: { y: -25, turn: 0.2 },
      },
      steps: 14,
      ease: overshoot,
    },
    rest: { pose: { crown: { turn: 0.16 } } },
  },
  glow: { color: "#2a7a6a", floor: "#7ae0b0" },
  splinters: [GREEN, STONE, GREEN_HIGH, GOLD, "#8a5ac0"],
})
