import { line, ring, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"

const YELLOW = "#ffd02e"
const YELLOW_DEEP = "#b04a2a"
const YELLOW_LIGHT = "#fffab0"
const BEAK = "#ff962a"
const NIGHT = "#1c0a24"

/** The feathers of a shuttlecock, on a chick that never asked for them. */
const skirt = (spread: number): Shape[] =>
  [-1, 1, 0].map((side) => ({
    points: limb(
      [-12, side * 7, -30, side * spread * 0.7, -46, side * spread],
      [6, 9, 7],
    ),
    colors: ["#e4f0ff"],
    light: 1.45,
    outer: 3.6,
    painted: {
      deep: "#6a7ad0",
      high: "#fffdf0",
      round: 6,
      strokes: [
        line([-14, side * 7, -30, side * spread * 0.7, -46, side * spread], 2, {
          strength: 0.7,
        }),
      ],
    },
  }))

const beak = (isOpen: boolean): Shape[] =>
  (isOpen
    ? [
        [15, -13, 42, -17, 20, 1],
        [15, 13, 40, 17, 20, -1],
      ]
    : [[15, -12, 42, 0, 15, 12]]
  ).map((points) => ({
    points,
    colors: [BEAK],
    isSharp: true,
    light: 1.5,
    outer: 3,
    painted: { deep: "#a03a3a", high: "#ffd86a", round: 5 },
  }))

/** Two black beads, wide open. */
const bead = (x: number, y: number, r: number) => [
  spot(ring(x, y, r).slice(0, 24), NIGHT),
  spot(ring(x + 1.6, y - 2, r * 0.34).slice(0, 24), "#ffffff"),
]

/** It faces to the right. "calm" is as calm as it gets. */
export const chick = (mood: "calm" | "flying" | "dizzy"): Glass => [
  ...skirt(mood === "dizzy" ? 26 : 19),
  ...beak(mood === "flying"),
  {
    points: ellipse(2, 0, 21, 20, 16),
    colors: [YELLOW],
    light: 1.45,
    outer: 5,
    painted: {
      deep: YELLOW_DEEP,
      high: YELLOW_LIGHT,
      round: 16,
      strokes: [
        wash([-12, 10, 4, 16], 6, 0.3, "light"),
        line([-14, -4, -9, 0, -14, 4], 2.4, { strength: 0.7 }),
        ...(mood === "dizzy"
          ? [
              line([4, -8, 10, -5, 16, -8], 3.4, { width: [3.4] }),
              line([4, 8, 10, 5, 16, 8], 3.4, { width: [3.4] }),
            ]
          : [...bead(10, -7, 5.4), ...bead(10, 8, 5)]),
      ],
    },
  },
]
