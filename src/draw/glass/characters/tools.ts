import { CELL } from "@/src/sim/grid"
import { strips } from "../cuts"
import { box, limb } from "../shapes"
import type { Cutter, Glass } from "../sheet"

/*
 * What several rooms are built with. All places are counted in cells, as in the
 * pictures of the rooms.
 */

export const at = (cells: number) => cells * CELL
export const cells = (...points: readonly number[]) => points.map(at)

/** Things that are cut over stone begin this far down, under its edge of gold. */
export const UNDER_LIP = 0.27

/** Something long along some points, so many pixels thick to each side. */
export const beam = (
  cut: Cutter,
  points: readonly number[],
  wide: number | readonly number[],
  glass: Glass,
) =>
  cut(limb(points.map(at), typeof wide === "number" ? [wide] : wide), {
    light: 0.5,
    unlit: 0.7,
    lead: 4.6,
    ...glass,
  })

/** A box from one corner to the other. */
export const slab = (
  cut: Cutter,
  [left, top, right, bottom]: readonly [number, number, number, number],
  glass: Glass,
) =>
  cut(box(at(left), at(top), at(right - left), at(bottom - top)), {
    light: 0.48,
    unlit: 0.7,
    lead: 5,
    ...glass,
  })

/** Lighter the nearer it is to a place: `low` far from it, and `high` there. */
export const glow =
  (x: number, y: number, reach: number, low: number, high: number) =>
  (px: number, py: number) =>
    low +
    (high - low) *
      Math.exp(-((px - at(x)) ** 2 + (py - at(y)) ** 2) / at(reach) ** 2)

/** Boards side by side, each so many pixels wide. */
export const upright = (width: number) => strips(0, width)
export const level = (width: number) => strips(Math.PI / 2, width)

/** All whole numbers from one to another, by steps. */
export const range = (from: number, to: number, step = 1) =>
  Array.from(
    { length: Math.floor((to - from) / step + 1e-6) + 1 },
    (_, i) => from + i * step,
  )
