import { Mesh, MeshGeometry, type Matrix, type Texture } from "pixi.js"
import type { Edges } from "./edges"

/*
 * A body that is one thick piece and bends, as rubber does. Its glass is laid along a
 * line of joints. The middle of what it stands on is always at 0, 0, however it is bent.
 */

/** Its back is bent from here to there, and its neck from the middle on, as parts of its length. */
const BACK = [0.14, 0.64] as const
const NECK = [0.5, 1] as const
/** Each joint is drawn as so many, so that no corner is seen. */
const FINER = 3
/** So much of the way to the middle of a bend its inner side goes at most, or it would fold. */
const INWARD = 0.62

const passed = (part: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (part - from) / (to - from)))

/** How far each joint is turned: `bend` is what its back is bent by, and `curl` its neck. */
export const bendAt = (
  i: number,
  count: number,
  { bend = 0, curl = 0 }: Readonly<{ bend?: number; curl?: number }>,
) => {
  const part = (i + 0.5) / count
  return passed(part, ...BACK) * bend + passed(part, ...NECK) * curl
}

/** A line of places, and the way that it goes at each of them. */
export type Spine = Readonly<{
  xs: Float32Array
  ys: Float32Array
  ways: Float32Array
  /** How far it is from one to the next. */
  long: number
}>

export const createSpine = (joints: number, length: number): Spine => {
  const count = joints * FINER + 1
  const [xs, ys, ways] = [0, 1, 2].map(() => new Float32Array(count))
  return { xs, ys, ways, long: length / (count - 1) }
}

/** How far its edge is off its middle there, on its one side or on the other. */
const edgeAt = ({ ways, long }: Spine, i: number, half: number) => {
  const last = ways.length - 1
  // Over two joints, so that it is as even as the bend itself.
  const from = Math.max(0, i - FINER)
  const to = Math.min(last, i + FINER)
  const turned = ways[to] - ways[from]
  const steps = to - from
  const inward = (INWARD * long * steps) / Math.max(1e-6, Math.abs(turned))
  return turned > 0
    ? { up: half, down: Math.min(half, inward) }
    : { up: Math.min(half, inward), down: half }
}

/** Calls back with both edges of the band at each of its places. */
const eachEdge = (
  spine: Spine,
  half: number,
  call: (x: number, y: number) => void,
) => {
  const { xs, ys, ways } = spine
  for (let i = 0; i < xs.length; i += 1) {
    const { up, down } = edgeAt(spine, i, half)
    const [x, y] = [-Math.sin(ways[i]), Math.cos(ways[i])]
    call(xs[i] - x * up, ys[i] - y * up)
    call(xs[i] + x * down, ys[i] + y * down)
  }
}

/** Bends it as its joints are, and puts it down at 0, 0. */
export const layBand = (
  { xs, ys, ways, long }: Spine,
  wayOf: (joint: number) => number,
  joints: number,
  half: number,
) => {
  const last = xs.length - 1
  for (let i = 0; i <= last; i += 1) {
    const at = Math.max(0, Math.min(joints - 1, (i / last) * joints - 0.5))
    const joint = Math.min(joints - 2, Math.floor(at))
    const [from, to] = [wayOf(joint), wayOf(joint + 1)]
    ways[i] = from + (to - from) * (at - joint)
    if (i === 0) {
      xs[0] = ys[0] = 0
      continue
    }
    const way = (ways[i] + ways[i - 1]) / 2
    xs[i] = xs[i - 1] + Math.cos(way) * long
    ys[i] = ys[i - 1] + Math.sin(way) * long
  }
  let [left, right, low] = [Infinity, -Infinity, -Infinity]
  eachEdge({ xs, ys, ways, long }, half, (x, y) => {
    left = Math.min(left, x)
    right = Math.max(right, x)
    low = Math.max(low, y)
  })
  for (let i = 0; i <= last; i += 1) {
    xs[i] -= (left + right) / 2
    ys[i] -= low
  }
}

/** Where the middle of it is after such a part of its length, and which way it goes there. */
export const seatOn = ({ xs, ys, ways }: Spine, part: number) => {
  const last = xs.length - 1
  const i = Math.max(0, Math.min(last, Math.round(part * last)))
  return { x: xs[i], y: ys[i], turn: ways[i] }
}

/** A picture that is laid along a spine, and goes past both of its ends by so much. */
export const createBandMesh = (
  texture: Texture,
  spine: Spine,
  beyond = 0,
): Mesh & { lay: () => void } => {
  const count = spine.xs.length + (beyond ? 2 : 0)
  const { width, height } = texture.orig
  const positions = new Float32Array(count * 4)
  const uvs = new Float32Array(count * 4)
  const indices = new Uint32Array((count - 1) * 6)
  const first = beyond ? 1 : 0
  for (let i = 0; i < count; i += 1) {
    const along = beyond + (i - first) * spine.long
    const u = Math.max(0, Math.min(1, along / width))
    uvs.set([u, 0, u, 1], i * 4)
    if (i === count - 1) uvs.set([1, 0, 1, 1], i * 4)
    if (i === 0) uvs.set([0, 0, 0, 1], 0)
    else {
      const at = i * 2
      indices.set([at - 2, at - 1, at, at, at - 1, at + 1], (i - 1) * 6)
    }
  }
  const geometry = new MeshGeometry({ positions, uvs, indices })
  const mesh = new Mesh({ geometry, texture })
  return Object.assign(mesh, {
    lay() {
      const half = height / 2
      const { xs, ys, ways } = spine
      const last = xs.length - 1
      for (let i = 0; i < count; i += 1) {
        const on = Math.max(0, Math.min(last, i - first))
        const out = i < first ? -beyond : i - first > last ? beyond : 0
        const { up, down } = edgeAt(spine, on, half)
        const [cos, sin] = [Math.cos(ways[on]), Math.sin(ways[on])]
        const [x, y] = [xs[on] + cos * out, ys[on] + sin * out]
        for (const [side, far] of [-up, down].entries()) {
          const at = i * 4 + side * 2
          const [toX, toY] = [x - sin * far, y + cos * far]
          // An edge never goes back: there it would fold over.
          const ahead =
            (toX - positions[at - 4]) * cos + (toY - positions[at - 3]) * sin
          const isBack = i > 0 && ahead < 0
          positions[at] = isBack ? positions[at - 4] : toX
          positions[at + 1] = isBack ? positions[at - 3] : toY
        }
      }
      geometry.getBuffer("aPosition").update()
    },
  })
}

/** Moves the edges so that they have all of it in them. */
export const includeBand = (
  edges: Edges,
  spine: Spine,
  half: number,
  { a, b, c, d, tx, ty }: Matrix,
) =>
  eachEdge(spine, half, (x, y) => {
    const across = a * x + c * y + tx
    const down = b * x + d * y + ty
    edges.left = Math.min(edges.left, across)
    edges.right = Math.max(edges.right, across)
    edges.top = Math.min(edges.top, down)
    edges.bottom = Math.max(edges.bottom, down)
  })
