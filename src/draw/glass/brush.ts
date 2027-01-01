import { flipped } from "./shapes"

/*
 * What a glass painter does with a brush, after the glass is cut: thin lines of
 * dark enamel, soft shadow, stains of other colors, and light scratched out of
 * the shadow again. All of it is lines, from which `window.ts` paints.
 */

/** Dark enamel, a soft shadow, light scratched out of it, or any color. */
type Paint = "ink" | "shade" | "light" | `#${string}`

export type Stroke = Readonly<{
  /** The brush goes softly through these: x, y, x, y and so on. */
  points: readonly number[]
  /** How wide it is on its way, at places that are equally far apart. */
  width: readonly number[]
  paint: Paint
  /** From 0 to 1. */
  strength: number
  /** How far its edge fades out. */
  soft: number
  /** It is the outline of a spot of paint, which is filled. */
  isFilled?: boolean
}>

export type Painted = Readonly<{
  /** The color in its shadow and in its light. They are guessed if it has none. */
  deep?: string
  high?: string
  /** How far in from its outline it curves away, and how strongly it is seen to. */
  round?: number
  relief?: number
  /** How deep its shadows are, from 0 to 1. A calm thing has light ones. */
  depth?: number
  /** How much its shadow is hatched with fine lines. */
  hatch?: number
  /** Which way the streaks in the glass run. By chance, if it isn't said. */
  grain?: number
  strokes?: readonly Stroke[]
}>

type More = Partial<Omit<Stroke, "points">>

/** The way of a brush, with enough points on it to be round. */
export const smooth = (
  points: readonly number[],
  isClosed = false,
): number[] => {
  const count = points.length / 2
  if (count < 3) return [...points]
  const at = (i: number, axis: number) =>
    points[
      (isClosed ? (i + count) % count : Math.max(0, Math.min(count - 1, i))) *
        2 +
        axis
    ]
  const found: number[] = []
  const steps = 5
  for (let i = 0; i < (isClosed ? count : count - 1); i += 1) {
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps
      for (const axis of [0, 1]) {
        const [a, b, c, d] = [-1, 0, 1, 2].map((by) => at(i + by, axis))
        found.push(
          0.5 *
            (2 * b +
              (c - a) * t +
              (2 * a - 5 * b + 4 * c - d) * t * t +
              (3 * b - a - 3 * c + d) * t * t * t),
        )
      }
    }
  }
  if (!isClosed) found.push(at(count - 1, 0), at(count - 1, 1))
  return found
}

/** A line that begins thin, swells, and thins out again. */
export const line = (
  points: readonly number[],
  wide: number,
  more: More = {},
): Stroke => ({
  points,
  width: [wide * 0.25, wide, wide * 0.8, wide * 0.1],
  paint: "ink",
  strength: 0.9,
  soft: 0.6,
  ...more,
})

/** A wide soft one that only makes it darker, or lighter. */
export const wash = (
  points: readonly number[],
  wide: number,
  strength = 0.5,
  paint: Paint = "shade",
): Stroke => ({
  points,
  width: [wide],
  paint,
  strength,
  soft: wide * 0.9,
})

/** A spot of paint with this outline. */
export const spot = (
  points: readonly number[],
  paint: Paint,
  more: More = {},
): Stroke => ({
  points,
  width: [0],
  paint,
  strength: 1,
  soft: 0.7,
  isFilled: true,
  ...more,
})

export const ring = (
  x: number,
  y: number,
  a: number,
  b = a,
  from = 0,
  to = Math.PI * 2,
): number[] =>
  Array.from({ length: 13 }, (_, i) => from + ((to - from) * i) / 12).flatMap(
    (turn) => [x + Math.cos(turn) * a, y + Math.sin(turn) * b],
  )

/** An oval as the outline of a pane: a ring without its last point, which is its first. */
export const round = (x: number, y: number, a: number, b = a): number[] =>
  ring(x, y, a, b).slice(0, 24)

/**
 * Lines that lead over from one to another: folds, hair, or the grain of a horn.
 * `make` gets each one's points, its number, and its part of the way.
 */
export const between = <Made>(
  from: readonly number[],
  to: readonly number[],
  count: number,
  make: (points: number[], i: number, part: number) => Made,
): Made[] =>
  Array.from({ length: count }, (_, i) => {
    const part = count === 1 ? 0.5 : i / (count - 1)
    return make(
      from.map((value, at) => value + (to[at] - value) * part),
      i,
      part,
    )
  })

/** Places along a line, all equally far apart, with the way that it goes there. */
export const along = <Made>(
  points: readonly number[],
  count: number,
  make: (x: number, y: number, way: number, i: number) => Made,
): Made[] => {
  const lengths = [0]
  for (let i = 2; i < points.length; i += 2) {
    const x = points[i] - points[i - 2]
    const y = points[i + 1] - points[i - 1]
    lengths.push(lengths[lengths.length - 1] + Math.hypot(x, y))
  }
  const all = lengths[lengths.length - 1]
  return Array.from({ length: count }, (_, i) => {
    const far = ((i + 0.5) / count) * all
    const at = Math.max(
      1,
      lengths.findIndex((length) => length >= far),
    )
    const part = (far - lengths[at - 1]) / (lengths[at] - lengths[at - 1])
    const [x1, y1, x2, y2] = points.slice(at * 2 - 2, at * 2 + 2)
    return make(
      x1 + (x2 - x1) * part,
      y1 + (y2 - y1) * part,
      Math.atan2(y2 - y1, x2 - x1),
      i,
    )
  })
}

/** Cuts a shape along lines, each from edge to edge. Give them left to right. */
export const alongLines = (...lines: readonly (readonly number[])[]) => {
  /** On which side of the nearest piece of the line a place is. */
  const isPast = (points: readonly number[], x: number, y: number) => {
    let nearest = Infinity
    let side = 0
    for (let i = 0; i + 3 < points.length; i += 2) {
      const right = points[i + 2] - points[i]
      const down = points[i + 3] - points[i + 1]
      const toX = x - points[i]
      const toY = y - points[i + 1]
      const part = Math.max(
        0,
        Math.min(1, (toX * right + toY * down) / (right ** 2 + down ** 2)),
      )
      const far = (toX - part * right) ** 2 + (toY - part * down) ** 2
      if (far >= nearest) continue
      nearest = far
      side = right * toY - down * toX
    }
    return side > 0
  }
  const ways = lines.map((points) => smooth(points))
  return (x: number, y: number) =>
    ways.reduce(
      (key, points, i) => key + (isPast(points, x, y) ? 1 << i : 0),
      0,
    )
}

/** The same strokes, seen from the other side. */
export const turnedOver = (strokes: readonly Stroke[] | undefined) =>
  strokes?.map((stroke) => ({
    ...stroke,
    points: flipped(stroke.points),
  }))
