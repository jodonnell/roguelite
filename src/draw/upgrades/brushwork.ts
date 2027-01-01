import {
  line,
  type Painted,
  ring,
  spot,
  type Stroke,
} from "@/src/draw/glass/brush"
import { curveThrough } from "@/src/draw/glass/paintPart"

/*
 * Goes over each piece of an emblem as the heroes were gone over: round, deep in its
 * shadow, with a gleam along the edge that the light falls on and a glint on that.
 */

/** Where the light falls from, as on all that is painted. */
const SUN = [0.63, -0.78] as const

type Edge = Readonly<{ x: number; y: number; sun: number; long: number }>

/** The outline in short pieces, moved in by so much, and how each faces the sun. */
const edgesOf = (curve: readonly number[], inward: number): Edge[] => {
  const count = curve.length / 2
  let area = 0
  for (let i = 0; i < count; i += 1) {
    const next = (i + 1) % count
    area +=
      curve[i * 2] * curve[next * 2 + 1] - curve[next * 2] * curve[i * 2 + 1]
  }
  const way = area > 0 ? 1 : -1
  return Array.from({ length: count }, (_, i) => {
    const next = (i + 1) % count
    const [x1, y1] = [curve[i * 2], curve[i * 2 + 1]]
    const [x2, y2] = [curve[next * 2], curve[next * 2 + 1]]
    const long = Math.hypot(x2 - x1, y2 - y1) || 1
    const outX = ((y2 - y1) / long) * way
    const outY = (-(x2 - x1) / long) * way
    return {
      x: (x1 + x2) / 2 - outX * inward,
      y: (y1 + y2) / 2 - outY * inward,
      sun: outX * SUN[0] + outY * SUN[1],
      long,
    }
  })
}

/** The longest way along the outline that faces the sun, or that looks away from it. */
const longest = (
  edges: readonly Edge[],
  isWanted: (sun: number) => boolean,
) => {
  let best: Edge[] = []
  let now: Edge[] = []
  const lengthOf = (run: readonly Edge[]) =>
    run.reduce((sum, { long }) => sum + long, 0)
  // Twice around, as it may begin anywhere.
  for (const edge of [...edges, ...edges]) {
    if (isWanted(edge.sun) && now.length < edges.length) now.push(edge)
    else now = []
    if (lengthOf(now) > lengthOf(best)) best = [...now]
  }
  return { run: best, length: lengthOf(best) }
}

/** A way for the brush. A straight edge is one piece, and gets its two ends. */
const wayAlong = (run: readonly Edge[]) => {
  if (run.length > 1) return run.flatMap(({ x, y }) => [x, y])
  const [{ x, y, long }] = run
  const half = long * 0.32
  return [
    x - half * SUN[1],
    y + half * SUN[0],
    x,
    y,
    x + half * SUN[1],
    y - half * SUN[0],
  ]
}

const LEAST = 9

export const brushwork = (
  points: readonly number[],
  isSoft: boolean,
  light = 0.92,
  own: readonly Stroke[] = [],
): Painted => {
  const curve = isSoft ? curveThrough(points) : points
  const [wide, high] = [0, 1].map((axis) => {
    const all = curve.filter((_, i) => i % 2 === axis)
    return Math.max(...all) - Math.min(...all)
  })
  const size = Math.min(wide, high)
  const painted = {
    round: Math.max(4, Math.min(17, size * 0.38)),
    relief: 1.1,
    depth: 0.72,
    hatch: 0.1,
  }
  if (size < LEAST) return { ...painted, strokes: own }
  const inward = Math.min(7.5, size * 0.2)
  const edges = edgesOf(curve, inward)
  const bright = longest(edges, (sun) => sun > 0.45)
  const strokes: Stroke[] = []
  if (bright.length > 8) {
    const thick = Math.min(4.2, size * 0.11)
    const way = wayAlong(bright.run)
    strokes.push(line(way, thick, { paint: "light", strength: 0.5, soft: 1.6 }))
    if (light >= 0.9 && size > 15) {
      const { x, y } = bright.run[Math.floor(bright.run.length * 0.5)]
      const glint = Math.min(3, size * 0.07)
      strokes.push(
        spot(ring(x, y, glint * 1.25, glint), "#fffdf2", { strength: 0.95 }),
      )
    }
  }
  return { ...painted, strokes: [...strokes, ...own] }
}
