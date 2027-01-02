import { type Container, Matrix, type PointData } from "pixi.js"
import { curveThrough, type Glass } from "../glass/paintPart"

/** How far something reaches from a place, each way. */
export type Edges = {
  left: number
  right: number
  top: number
  bottom: number
}

/** The corners of a shape, and how far the lead goes past them. */
type Corners = Readonly<{ points: readonly number[]; lead: number }>

/** How thick the lead is where a shape says nothing else. */
const LEAD = 5.5
/** Every such angle, the farthest point that way is one of the corners. */
const WAYS = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6)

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
  const { position, rotation, scale, skew } = view
  const across = rotation + skew.y
  const down = rotation - skew.x
  const place = new Matrix(
    Math.cos(across) * scale.x,
    Math.sin(across) * scale.x,
    -Math.sin(down) * scale.y,
    Math.cos(down) * scale.y,
    position.x,
    position.y,
  )
  return on ? place.prepend(on) : place
}

export const createEdges = (): Edges => ({
  left: Infinity,
  right: -Infinity,
  top: Infinity,
  bottom: -Infinity,
})

/** How large a thing is shown at a place. */
const sizeAt = ({ a, b, c, d }: Matrix) => Math.sqrt(Math.abs(a * d - b * c))
/** Smaller than this it is folded away. */
const LEAST = 0.03

/*
 * This is done for every foe in every frame, so nothing new is made for it: the
 * edges themselves are moved.
 */

const include = (
  edges: Edges,
  { a, b, c, d, tx, ty }: Matrix,
  x: number,
  y: number,
  by: number,
) => {
  const across = a * x + c * y + tx
  const down = b * x + d * y + ty
  if (across - by < edges.left) edges.left = across - by
  if (across + by > edges.right) edges.right = across + by
  if (down - by < edges.top) edges.top = down - by
  if (down + by > edges.bottom) edges.bottom = down + by
}

/** Moves the edges so that they have a piece of glass at this place in them. */
export const includeGlass = (edges: Edges, glass: Glass, at: Matrix) => {
  const size = sizeAt(at)
  if (size < LEAST) return
  for (const { points, lead } of cornersOf(glass)) {
    for (let i = 0; i < points.length; i += 2) {
      include(edges, at, points[i], points[i + 1], lead * size)
    }
  }
}

/** The same for a ribbon that is half as wide as this. */
export const includeRibbon = (
  edges: Edges,
  points: readonly PointData[],
  half: number,
  at: Matrix,
) => {
  const size = sizeAt(at)
  if (size < LEAST) return
  for (const { x, y } of points) include(edges, at, x, y, half * size)
}

/** The same for a broad one, such as half a coat: its end is cut straight, and isn't round. */
export const includeBroad = (
  edges: Edges,
  points: readonly PointData[],
  half: number,
  at: Matrix,
) => {
  const size = sizeAt(at)
  if (size < LEAST) return
  points.forEach(({ x, y }, i) => {
    const from = points[Math.max(0, i - 1)]
    const to = points[Math.min(points.length - 1, i + 1)]
    const [aside, down] = [to.x - from.x, to.y - from.y]
    const part = half / (Math.hypot(aside, down) || 1)
    for (const side of [part, -part])
      include(edges, at, x - down * side, y + aside * side, 0)
  })
}
