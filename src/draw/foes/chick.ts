import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { disc, NIGHT } from "./pieces"

const YELLOW = "#ffe04a"
const BEAK = "#ff9a2e"

/** The feathers of a shuttlecock, on a chick that never asked for them. */
const skirt = (spread: number): Shape[] =>
  [-1, 1, 0].map((side) => ({
    points: limb(
      [-12, side * 7, -30, side * spread * 0.7, -46, side * spread],
      [6, 9, 7],
    ),
    colors: [side === 0 ? "#ffffff" : "#d8f0ff"],
    light: 1.25,
    outer: 3.6,
  }))

const beak = (isOpen: boolean): Shape[] =>
  isOpen
    ? [
        { points: [18, -10, 38, -14, 22, 0] },
        { points: [18, 10, 36, 14, 22, 0] },
      ].map(({ points }) => ({
        points,
        colors: [BEAK],
        isSharp: true,
        light: 1.2,
        outer: 3.4,
      }))
    : [
        {
          points: [18, -8, 37, 0, 18, 8],
          colors: [BEAK],
          isSharp: true,
          light: 1.2,
          outer: 3.4,
        },
      ]

/** It faces to the right. "calm" is as calm as it gets. */
export const chick = (mood: "calm" | "flying" | "dizzy"): Glass => [
  ...skirt(mood === "dizzy" ? 26 : 19),
  ...beak(mood === "flying"),
  {
    points: ellipse(2, 0, 21, 20, 16),
    colors: [YELLOW, "#fff08a"],
    light: 1.25,
    outer: 5,
    cut: (x, y) => (x + y < 0 ? 0 : 1),
  },
  ...(mood === "dizzy"
    ? [
        disc(10, -6, 7, 2.6, NIGHT, { light: 0.4, outer: 1 }),
        disc(10, 8, 7, 2.6, NIGHT, { light: 0.4, outer: 1 }),
      ]
    : [
        disc(9, -7, 8, 8, "#ffffff", { light: 1.3, outer: 2.6 }),
        disc(9, 8, 7, 7, "#ffffff", { light: 1.3, outer: 2.6 }),
        disc(12, -7, 3, 3, NIGHT, { light: 0.4, outer: 0.6 }),
        disc(12, 8, 3, 3, NIGHT, { light: 0.4, outer: 0.6 }),
      ]),
]
