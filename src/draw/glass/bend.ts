import type { PointData } from "pixi.js"
import { mix } from "../between"

/** Between two joints it bends in so many places, so that no corner is seen. */
const PIECES = 4
/** Over so many of its pieces it bends to lie down on the ground. */
const LYING_DOWN = 8

/** The points of something that has so many joints, all in one place at first. */
export const createSpine = (joints: number): PointData[] =>
  Array.from({ length: joints * PIECES + 1 }, () => ({ x: 0, y: 0 }))

/**
 * Lays a spine along the ways that its joints point, from where its first point
 * is to where the joints end. With a `ground` it lies down there.
 */
export const bendSpine = (
  spine: readonly PointData[],
  ways: readonly number[],
  length: number,
  ground = Infinity,
) => {
  const joint = length / ways.length
  const last = spine.length - 1
  const [start] = spine
  let { x, y } = start
  for (let i = 1; i <= last; i += 1) {
    const at = Math.max(0, (i - 0.5) / PIECES - 0.5)
    const before = Math.min(ways.length - 1, Math.floor(at))
    const after = Math.min(ways.length - 1, before + 1)
    const way = mix(ways[before], ways[after], at - before)
    const piece = joint / PIECES
    const fall = Math.min(
      Math.sin(way),
      Math.max(0, ground - y) / (piece * LYING_DOWN),
    )
    // What can't fall goes on to the side, and so is as long as before.
    const side = Math.cos(way) < 0 ? -1 : 1
    x += side * Math.sqrt(1 - fall * fall) * piece
    y += fall * piece
    spine[i].x = x
    spine[i].y = y
  }
  if (ground < Infinity) return
  // Rounding off its corners has moved its end a little.
  let offX = start.x - x
  let offY = start.y - y
  for (const way of ways) {
    offX += Math.cos(way) * joint
    offY += Math.sin(way) * joint
  }
  for (let i = 1; i <= last; i += 1) {
    spine[i].x += (offX * i) / last
    spine[i].y += (offY * i) / last
  }
}
