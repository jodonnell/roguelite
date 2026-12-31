import { type Container, Matrix, type PointData } from "pixi.js"
import { curveThrough, type Glass } from "../glass/paintPart"

/** How far something reaches from a place, each way. */
export type Edges = Readonly<{
  left: number
  right: number
  top: number
  bottom: number
}>

/** The corners of a shape, and how far the lead goes past them. */
type Corners = Readonly<{ points: readonly number[]; lead: number }>

/** How thick the lead is where a shape says nothing else. */
const LEAD = 5.5
/** Every such angle, the farthest point that way is one of the corners. */
const WAYS = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12)

const known = new Map<Glass, readonly Corners[]>()

const findCorners = (glass: Glass): Corners[] =>
  glass.map(({ points, isSharp, outer = LEAD }) => {
    const curve = isSharp ? points : curveThrough(points)
    const corners = new Set<number>()
    for (const way of WAYS) {
      const [across, down] = [Math.cos(way), Math.sin(way)]
      let best = 0
      let far = -Infinity
      for (let i = 0; i < curve.length; i += 2) {
        const value = curve[i] * across + curve[i + 1] * down
        if (value > far) [best, far] = [i, value]
      }
      corners.add(best)
    }
    return {
      points: [...corners].flatMap((i) => [curve[i], curve[i + 1]]),
      lead: outer / 2,
    }
  })

const cornersOf = (glass: Glass) => {
  const corners = known.get(glass) ?? findCorners(glass)
  known.set(glass, corners)
  return corners
}

/** Where a view is within what it is in. */
export const placeOfView = (view: Container, on?: Matrix): Matrix => {
  const { position, rotation, scale } = view
  const place = new Matrix()
    .scale(scale.x, scale.y)
    .rotate(rotation)
    .translate(position.x, position.y)
  return on ? place.prepend(on) : place
}

export const NOWHERE: Edges = {
  left: Infinity,
  right: -Infinity,
  top: Infinity,
  bottom: -Infinity,
}

const include = (
  { left, right, top, bottom }: Edges,
  { x, y }: PointData,
  by: number,
): Edges => ({
  left: Math.min(left, x - by),
  right: Math.max(right, x + by),
  top: Math.min(top, y - by),
  bottom: Math.max(bottom, y + by),
})

/** These edges, and all of a piece of glass that is at this place. */
export const withGlass = (edges: Edges, glass: Glass, at: Matrix): Edges => {
  const size = Math.sqrt(Math.abs(at.a * at.d - at.b * at.c))
  // It is folded away.
  if (size < 0.03) return edges
  let all = edges
  for (const { points, lead } of cornersOf(glass)) {
    for (let i = 0; i < points.length; i += 2) {
      const point = at.apply({ x: points[i], y: points[i + 1] })
      all = include(all, point, lead * size)
    }
  }
  return all
}

/** These edges, and all of a ribbon that is half as wide as this. */
export const withRibbon = (
  edges: Edges,
  points: readonly PointData[],
  half: number,
  at: Matrix,
): Edges => {
  const size = Math.sqrt(Math.abs(at.a * at.d - at.b * at.c))
  if (size < 0.03) return edges
  return points.reduce(
    (all, point) => include(all, at.apply(point), half * size),
    edges,
  )
}
