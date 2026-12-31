import type { Graphics } from "pixi.js"
import { INK } from "../look"

type Arc = Readonly<{
  x: number
  y: number
  /** How far it is from the middle to both of its edges. */
  inner: number
  outer: number
  /** From where to where it goes: 0 is right, and it turns by way of down. */
  from: number
  to: number
  /** How many panes there are, and which part of its place each fills. */
  count: number
  filled?: number
  colors: readonly string[]
  alpha?: number
  lead?: number
}>

/** An edge is bent, and goes straight for no more than this. */
const BEND = 0.16

const edge = (
  { x, y }: Arc,
  reach: number,
  from: number,
  to: number,
): number[] => {
  const steps = Math.max(1, Math.ceil(Math.abs(to - from) / BEND))
  return Array.from({ length: steps + 1 }, (_, i) => {
    const way = from + ((to - from) * i) / steps
    return [x + Math.cos(way) * reach, y + Math.sin(way) * reach]
  }).flat()
}

/** Panes side by side around a point, with lead around each. */
export const drawArc = (g: Graphics, arc: Arc) => {
  const { inner, outer, from, to, count, colors } = arc
  const { filled = 1, alpha = 1, lead = 3 } = arc
  const wide = (to - from) / count
  for (let i = 0; i < count; i += 1) {
    const start = from + wide * (i + (1 - filled) / 2)
    const end = start + wide * filled
    g.poly([...edge(arc, outer, start, end), ...edge(arc, inner, end, start)])
      .fill({ color: colors[i % colors.length], alpha })
      .stroke({ color: INK, width: lead, join: "round", alpha })
  }
}
