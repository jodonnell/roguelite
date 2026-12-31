import {
  Container,
  Graphics,
  GraphicsContext,
  Mesh,
  MeshGeometry,
  Rectangle,
  type Texture,
} from "pixi.js"
import type { Glass, Painting } from "../../glass/paintPart"
import { onPainted } from "../../glass/part"

/*
 * Cracks a painted part into pieces. Where to is worked out once for each picture, and
 * all of its pieces share the picture itself, so that many can lie about.
 */

type Shard = Readonly<{
  geometry: MeshGeometry
  /** The lead that is torn, and the fresh edge that shines. */
  edge: GraphicsContext
  /** Its middle, from the 0, 0 of the part. */
  x: number
  y: number
  /** What is seen of it, from its middle. */
  bounds: Rectangle
}>

type Piece = Readonly<{
  view: Container
  x: number
  y: number
  flash: (isFlashing: boolean) => void
}>

type At = readonly [x: number, y: number]

/** How far the cracks stray, as a part of a piece. */
const STRAYS = 0.2
const KINKS = 0.13
/** Less than this of it is seen: then it is no piece. */
const LEAST_SEEN = 0.07
const LOOKS_EVERY = 4
const EDGE_STEPS = 14
const TORN = {
  width: 7,
  color: "#140c26",
  cap: "round",
  join: "round",
} as const
const FRESH = {
  width: 2.6,
  color: "#fff4d0",
  cap: "round",
  join: "round",
} as const

const chance = (by: number) => (Math.random() * 2 - 1) * by

const shardsOf = (
  { normal: pixels, width, height, left, top }: Painting,
  { orig }: Texture,
  [across, down]: At,
): readonly Shard[] => {
  const fine = width / orig.width
  const [wide, high] = [orig.width / across, orig.height / down]
  const isSeen = ([x, y]: At) => {
    const [column, row] = [(x - left) * fine, (y - top) * fine].map(Math.floor)
    if (column < 0 || row < 0 || column >= width || row >= height) return false
    return pixels[(row * width + column) * 4 + 3] > 150
  }
  const knots = Array.from({ length: down + 1 }, (_, row) =>
    Array.from({ length: across + 1 }, (_, column): At => {
      const isRim = [column % across, row % down].map((at) => at === 0)
      return [
        left + (column + (isRim[0] ? 0 : chance(STRAYS))) * wide,
        top + (row + (isRim[1] ? 0 : chance(STRAYS))) * high,
      ]
    }),
  )
  /** From one knot to the next, and not quite straight. */
  const crack = (a: At, b: At, isRim: boolean): readonly At[] => {
    const at = (part: number): At => {
      const off = isRim ? 0 : chance(KINKS)
      return [
        a[0] + (b[0] - a[0]) * part - (b[1] - a[1]) * off,
        a[1] + (b[1] - a[1]) * part + (b[0] - a[0]) * off,
      ]
    }
    return [a, at(0.3), at(0.62), b]
  }
  const level = knots.map((row, i) =>
    row.slice(1).map((to, j) => crack(row[j], to, i % down === 0)),
  )
  const upright = knots
    .slice(1)
    .map((row, i) =>
      row.map((to, j) => crack(knots[i][j], to, j % across === 0)),
    )
  const shards: Shard[] = []
  for (let row = 0; row < down; row += 1) {
    for (let column = 0; column < across; column += 1) {
      const sides = [
        { points: level[row][column], isRim: row === 0 },
        { points: upright[row][column + 1], isRim: column === across - 1 },
        {
          points: level[row + 1][column].toReversed(),
          isRim: row === down - 1,
        },
        { points: upright[row][column].toReversed(), isRim: column === 0 },
      ]
      const outline = sides.flatMap(({ points }) => points.slice(0, -1))
      const seen: At[] = []
      const [fromX, toX] = [
        left + (column - 0.3) * wide,
        left + (column + 1.3) * wide,
      ]
      let looked = 0
      for (let x = fromX; x < toX; x += LOOKS_EVERY) {
        for (
          let y = top + (row - 0.3) * high;
          y < top + (row + 1.3) * high;
          y += LOOKS_EVERY
        ) {
          if (!isInside(outline, x, y)) continue
          looked += 1
          if (isSeen([x, y])) seen.push([x, y])
        }
      }
      if (seen.length < 4 || seen.length < looked * LEAST_SEEN) continue
      const [xs, ys] = [0, 1].map((axis) => seen.map((at) => at[axis]))
      const [minX, maxX] = [Math.min(...xs), Math.max(...xs)]
      const [minY, maxY] = [Math.min(...ys), Math.max(...ys)]
      const [x, y] = [(minX + maxX) / 2, (minY + maxY) / 2]
      const middle: At = [0, 1].map(
        (axis) =>
          outline.reduce((sum, at) => sum + at[axis], 0) / outline.length,
      ) as unknown as At
      const all = [middle, ...outline]
      const count = outline.length
      const edge = new GraphicsContext()
      for (const { points, isRim } of sides) {
        if (!isRim) drawEdge(edge, points, isSeen, x, y)
      }
      shards.push({
        geometry: new MeshGeometry({
          positions: new Float32Array(
            all.flatMap((at) => [at[0] - x, at[1] - y]),
          ),
          uvs: new Float32Array(
            all.flatMap((at) => [
              (at[0] - left) / orig.width,
              (at[1] - top) / orig.height,
            ]),
          ),
          indices: new Uint32Array(
            outline.flatMap((_, i) => [0, i + 1, ((i + 1) % count) + 1]),
          ),
        }),
        edge,
        x,
        y,
        bounds: new Rectangle(minX - x, minY - y, maxX - minX, maxY - minY),
      })
    }
  }
  return shards
}

const isInside = (outline: readonly At[], x: number, y: number) => {
  let isIn = false
  outline.forEach(([ax, ay], i) => {
    const [bx, by] = outline[(i + 1) % outline.length]
    if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) {
      isIn = !isIn
    }
  })
  return isIn
}

/** The crack is seen only where there is glass. */
const drawEdge = (
  edge: GraphicsContext,
  points: readonly At[],
  isSeen: (at: At) => boolean,
  x: number,
  y: number,
) => {
  const runs: At[][] = [[]]
  points.slice(1).forEach((to, i) => {
    const from = points[i]
    for (let step = 0; step <= EDGE_STEPS; step += 1) {
      const part = step / EDGE_STEPS
      const at: At = [
        from[0] + (to[0] - from[0]) * part,
        from[1] + (to[1] - from[1]) * part,
      ]
      if (isSeen(at)) runs.at(-1)?.push([at[0] - x, at[1] - y])
      else if (runs.at(-1)?.length) runs.push([])
    }
  })
  for (const run of runs) {
    if (run.length < 3) continue
    for (const look of [TORN, FRESH]) {
      edge.moveTo(...run[0])
      for (const at of run.slice(1)) edge.lineTo(...at)
      edge.stroke(look)
    }
  }
}

const known = new WeakMap<Glass, Map<string, readonly Shard[]>>()

/** The pieces of a part, or none if it isn't painted yet. */
export const crack = (glass: Glass, into: At): readonly Piece[] => {
  const pieces: Piece[] = []
  let isLate = false
  onPainted(glass, ({ painting, normal, flash }) => {
    if (isLate) return
    const ways = known.get(glass) ?? new Map<string, readonly Shard[]>()
    known.set(glass, ways)
    const way = into.join()
    const shards = ways.get(way) ?? shardsOf(painting, normal, into)
    ways.set(way, shards)
    for (const { geometry, edge, x, y, bounds } of shards) {
      const mesh = new Mesh({ geometry, texture: normal })
      const view = new Container({ children: [mesh, new Graphics(edge)] })
      view.boundsArea = bounds
      pieces.push({
        view,
        x,
        y,
        flash(isFlashing) {
          mesh.texture = isFlashing ? flash : normal
        },
      })
    }
  })
  isLate = true
  return pieces
}
