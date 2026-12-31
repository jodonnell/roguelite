import type { ShotLook } from "@/src/sim/shots"
import type { Glass } from "../glass/paintPart"
import { oval, slices } from "./shapes"

/*
 * All that flies glows, and has a pale rim, so that it is seen in time before
 * a dark wall and a bright window. They fly to the right.
 */
const RIM = { light: 1.7, outer: 4.5 }

const blot: Glass = [
  {
    points: [-46, 0, -20, -13, 2, -22, 18, -13, 23, 0, 18, 13, 2, 22, -20, 13],
    colors: ["#e6d8ff"],
    ...RIM,
  },
  {
    points: [-30, 0, -12, -8, 2, -15, 13, -8, 16, 0, 13, 8, 2, 15, -12, 8],
    colors: ["#8a5cff", "#7746f0"],
    light: 1.2,
    outer: 2.5,
    inner: 2,
    cut: (x, y) => (x < -4 ? 0 : y < 0 ? 1 : 2),
  },
]

const chip: Glass = [
  {
    points: [-25, 10, -2, -25, 25, 5, 5, 23],
    colors: ["#fff3cf"],
    isSharp: true,
    ...RIM,
  },
  {
    points: [-15, 7, -1, -15, 16, 4, 4, 14],
    colors: ["#ffb52e", "#ff9a1e"],
    isSharp: true,
    light: 1.25,
    outer: 2.5,
    inner: 2,
    cut: (x, y) => (y < x * 0.4 + 2 ? 0 : 1),
  },
]

/** Its foot is at 0, 0. */
const wave: Glass = [
  {
    points: [
      -66, 0, -66, 0, -32, -9, -14, -30, -12, -72, 16, -70, 38, -44, 38, 0, 38,
      0,
    ],
    colors: ["#fff3cf"],
    ...RIM,
  },
  {
    points: [
      -44, -4, -44, -4, -20, -12, -4, -32, -4, -62, 14, -60, 30, -40, 30, -4,
      30, -4,
    ],
    colors: ["#ffc13d", "#ffa92b", "#ffd768"],
    light: 1.25,
    outer: 2.5,
    inner: 2.2,
    cut: (x, y) => Math.floor((y - x * 0.5) / 20),
  },
]

const puddle: Glass = [
  {
    points: oval(0, -4, 36, 9, 14),
    colors: ["#ffd9df"],
    ...RIM,
  },
  {
    points: oval(0, -4, 28, 4.5, 12),
    colors: ["#ff7d95", "#ff6a86"],
    light: 1.2,
    outer: 2,
    inner: 1.6,
    cut: (x) => Math.floor((x + 28) / 14),
  },
]

const firefly: Glass = [
  {
    points: [-3, -3, -16, -19, -23, -8, -8, 2],
    colors: ["#f1ffd8"],
    light: 1.4,
    outer: 3,
  },
  {
    points: oval(0, 0, 13, 11),
    colors: ["#d2ff5e", "#e4ff8c"],
    light: 1.7,
    outer: 3.5,
    inner: 1.6,
    cut: slices(3),
  },
]

/** A dollop, with a tail behind it and a pea and a carrot in it. */
const soup: Glass = [
  {
    points: [
      -62, 4, -34, -14, -14, -26, 12, -30, 32, -14, 34, 8, 18, 26, -8, 28, -30,
      16,
    ],
    colors: ["#ffe9c2"],
    ...RIM,
  },
  {
    points: [
      -44, 3, -24, -9, -10, -18, 10, -22, 24, -10, 26, 6, 13, 19, -6, 20, -22,
      11,
    ],
    colors: ["#ff8a2a", "#ffa53c", "#ff7420"],
    light: 1.3,
    outer: 2.5,
    inner: 2,
    cut: (x, y) => Math.floor((x + y * 0.6 + 60) / 20),
  },
  { points: oval(9, -6, 6, 6), colors: ["#9be04a"], light: 1.4, outer: 2 },
  { points: oval(-6, 7, 6, 5), colors: ["#ffe27a"], light: 1.5, outer: 2 },
]

export const shotGlass: Readonly<Record<ShotLook, Glass>> = {
  blot,
  chip,
  wave,
  puddle,
  firefly,
  soup,
}

/** Burns on a puddle. Its foot is at 0, 0, and it is this high. */
export const FLAME_HEIGHT = 40
export const flame: Glass = [
  {
    points: [0, -40, 0, -40, 8, -22, 11, -9, 6, 0, -6, 0, -11, -9, -8, -22],
    colors: ["#ff7a2e"],
    light: 1.4,
    outer: 3.5,
  },
  {
    points: [0, -25, 5, -11, 4, -3, -4, -3, -5, -11],
    colors: ["#ffe27a"],
    light: 1.7,
    outer: 1.6,
  },
]
