import { Container } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { mix } from "../between"
import { fan, strips } from "../glass/cuts"
import type { Light } from "../glass/filter"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, limb } from "../glass/shapes"
import { oval, slices } from "../things/shapes"
import type { FurnitureLook } from "./figure"

const BRASS = ["#e0b04a", "#ecc05c", "#cc9c3c"]
const INK = ["#2a2440"]

/** All of it hangs from 0. */
const cord = (
  long: number,
  colors: readonly string[] = ["#b09a78"],
): Shape => ({
  points: box(-3, -2, 6, long + 4),
  colors,
  isSharp: true,
  light: 0.56,
  outer: 3.4,
  cut: (_, y) => Math.floor(y / 12),
})
const nail: Shape = {
  points: oval(0, 0, 7),
  colors: ["#8a86a8"],
  light: 0.66,
  outer: 4,
}
/** A bell with its clapper, from its top on. */
const bell = (
  x: number,
  y: number,
  size: number,
  colors: readonly string[] = BRASS,
): Shape[] => {
  const at = (points: readonly number[]) =>
    points.map((value, i) => value * size + (i % 2 ? y : x))
  return [
    {
      points: oval(x, y + size * 1.02, size * 0.2),
      colors: ["#8a86a8"],
      light: 0.6,
      outer: 4,
    },
    {
      points: at([
        -0.22, 0, 0.22, 0, 0.46, 0.2, 0.54, 0.62, 0.78, 0.92, -0.78, 0.92,
        -0.54, 0.62, -0.46, 0.2,
      ]),
      colors,
      light: 0.72,
      outer: 6,
      cut: (u) => Math.floor((u - x) / (size * 0.36)),
    },
    {
      points: box(x - size * 0.84, y + size * 0.84, size * 1.68, size * 0.17),
      colors,
      isSharp: true,
      light: 0.8,
      outer: 4.5,
    },
  ]
}

/** Something on a nail, that swings as it is struck. It may shine while it rings. */
const hangs = (
  glass: Glass,
  shining: (x: number, y: number, strength: number) => Light[] = () => [],
): FurnitureLook => ({
  glasses: [glass],
  create(piece) {
    const view = new Container({ children: [createPart(glass).view] })
    view.position.set(piece.x, piece.y - CELL)
    let ring = 0
    return {
      view,
      told({ what }) {
        if (what === "rings") ring = 1
      },
      step() {
        ring *= 0.975
      },
      draw(run, alpha) {
        // Somebody has eaten it.
        view.visible = piece.state !== "gone"
        const shiver = Math.sin((run.step + alpha) * 1.9) * ring * ring * 0.05
        view.rotation = mix(piece.wasTurn, piece.turn, alpha) + shiver
        view.scale.set(1 + ring * 0.05)
      },
      lights: () => (ring > 0.04 ? shining(piece.x, piece.y, ring) : []),
    }
  },
})

/** The best ham. Both of them wanted it, so it has a line drawn round its middle. */
export const ham = hangs([
  cord(22),
  {
    points: [
      -9, 14, 9, 14, 13, 32, 32, 54, 34, 86, 12, 108, -14, 107, -34, 84, -31,
      54, -13, 32,
    ],
    colors: ["#c88a78", "#d49a86", "#b87a6a"],
    light: 0.7,
    outer: 7,
    cut: fan(0, 20, 12),
  },
  {
    points: [-8, 6, -14, 0, 0, -6, 14, 0, 8, 6, 9, 24, -9, 24],
    colors: ["#f0e4c4"],
    light: 0.84,
    outer: 5,
  },
  {
    points: limb([-33, 68, -10, 74, 12, 73, 34, 67], [3.4]),
    colors: ["#f0e4c4"],
    isSharp: true,
    light: 0.9,
    outer: 2,
    cut: strips(0, 9),
  },
])
/** A pan with a face that somebody scratched in its bottom. */
export const pan = hangs([
  {
    points: [-6, 0, 6, 0, 9, 48, -9, 48],
    colors: ["#8a6448"],
    light: 0.56,
    outer: 5,
  },
  nail,
  {
    points: oval(0, 78, 35, 35, 18),
    colors: ["#c8885a", "#d49868", "#b87a4e"],
    light: 0.66,
    outer: 7,
    cut: fan(0, 78, 11),
  },
  {
    points: oval(0, 78, 25, 25, 16),
    colors: ["#e0a878", "#d49c6c"],
    light: 0.76,
    outer: 4,
    cut: strips(0.7, 17),
  },
  ...[-8, 8].map((x): Shape => ({
    points: oval(x, 73, 3),
    colors: INK,
    light: 0.3,
    outer: 0,
  })),
  {
    points: limb([-10, 84, 0, 90, 10, 84], [2.2]),
    colors: INK,
    isSharp: true,
    light: 0.3,
    outer: 0,
  },
])
/** For service. There is none. */
export const deskBell = hangs([
  cord(40),
  nail,
  ...bell(0, 30, 42),
  {
    points: [-26, 86, 24, 82, 28, 106, -22, 110],
    colors: ["#f0e4c4", "#e4d6b0"],
    light: 0.8,
    outer: 4.5,
    cut: (_, y) => (y < 95 ? 0 : 1),
  },
])
export const pocketWatch = hangs([
  {
    points: box(-4, -2, 8, 44),
    colors: BRASS,
    isSharp: true,
    light: 0.64,
    outer: 4,
    cut: (_, y) => Math.floor(y / 9),
  },
  nail,
  { points: oval(0, 42, 9), colors: BRASS, light: 0.7, outer: 4.5 },
  {
    points: oval(0, 78, 36, 36, 20),
    colors: BRASS,
    light: 0.7,
    outer: 7,
    cut: slices(12),
  },
  {
    points: oval(0, 78, 26, 26, 16),
    colors: ["#f4ead0", "#e8dcbc"],
    light: 0.88,
    outer: 4,
    cut: slices(4),
  },
  {
    points: limb([0, 60, 0, 78, 13, 86], [2.6]),
    colors: INK,
    isSharp: true,
    light: 0.3,
    outer: 0,
  },
])

/** The windows of the town: whoever hears it hopes that it is supper. */
const WINDOWS = [27.7, 31.6, 35.8, 40, 44.1, 52.5, 56.3]
export const supperBell = hangs(
  [nail, cord(26), ...bell(0, 20, 78)],
  (_, y, strength) =>
    WINDOWS.map((x) => ({
      x: x * CELL,
      y: y + 2 * CELL,
      reach: 200,
      color: [1, 0.74, 0.36],
      strength: Math.min(1, strength * 1.3),
    })),
)
export const windChime = hangs([
  cord(26),
  nail,
  ...[-26, -9, 9, 26].map((x, i): Shape => ({
    points: box(x - 6, 34, 12, [58, 74, 68, 50][i]),
    colors: ["#a8b8d4", "#98a8c8"],
    isSharp: true,
    light: 0.74,
    outer: 4.5,
    cut: strips(0.6, 24),
  })),
  {
    points: [-40, 38, -30, 22, 0, 14, 30, 22, 40, 38],
    colors: ["#8a6448", "#966e50"],
    light: 0.62,
    outer: 6,
    cut: strips(0, 20),
  },
])
/** Two, on one ribbon. They were to ring all day. */
export const weddingBells = hangs([
  {
    points: limb([-24, 36, 0, 0, 24, 40], [4]),
    colors: ["#c8b0ff"],
    isSharp: true,
    light: 0.7,
    outer: 4,
  },
  ...bell(24, 40, 38, ["#d8d4e8", "#c8c4dc"]),
  ...bell(-22, 32, 38),
  {
    points: [0, 6, -34, -8, -36, 20, 0, 10, 36, 20, 34, -8],
    colors: ["#c8b0ff", "#b8a0f0"],
    light: 0.8,
    outer: 5,
    cut: (x) => (x < 0 ? 0 : 1),
  },
])
