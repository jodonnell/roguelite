/*
 * Outlines, as x and y by turns. A shape's own numbers have y going down, as
 * everywhere, and those that stand on something begin at its bottom.
 */

export type Points = readonly number[]

export const box = (x: number, y: number, w: number, h: number): Points => [
  x,
  y,
  x + w,
  y,
  x + w,
  y + h,
  x,
  y + h,
]

export const ellipse = (
  x: number,
  y: number,
  a: number,
  b = a,
  count = 28,
): Points =>
  Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2).flatMap(
    (turn) => [x + Math.cos(turn) * a, y + Math.sin(turn) * b],
  )

/** A star with `count` points, the first of them straight up. */
export const starOf = (
  x: number,
  y: number,
  long: number,
  short: number,
  count: number,
): number[] =>
  Array.from({ length: count * 2 }, (_, i) => {
    const way = (i / count) * Math.PI - Math.PI / 2
    const far = i % 2 ? short : long
    return [x + Math.cos(way) * far, y + Math.sin(way) * far]
  }).flat()

/** What is on the right, on the left. */
export const flipped = (points: Points): number[] =>
  points.map((value, i) => (i % 2 ? value : -value))

const ARC_STEPS = 14

/** A window with a pointed top, standing on the middle of its sill. */
export const lancet = (x: number, y: number, w: number, h: number): Points => {
  const spring = y - h + w * Math.sin(Math.PI / 3)
  const turns = Array.from(
    { length: ARC_STEPS + 1 },
    (_, i) => ((i / ARC_STEPS) * Math.PI) / 3,
  )
  const up = turns.flatMap((turn) => [
    x - w / 2 + w * (1 - Math.cos(turn)),
    spring - w * Math.sin(turn),
  ])
  const down = turns
    .toReversed()
    .flatMap((turn) => [
      x + w / 2 - w * (1 - Math.cos(turn)),
      spring - w * Math.sin(turn),
    ])
  return [x - w / 2, y, ...up, ...down, x + w / 2, y]
}

/** A window with a round top, standing on the middle of its sill. */
export const arch = (x: number, y: number, w: number, h: number): Points => {
  const spring = y - h + w / 2
  const top = Array.from({ length: ARC_STEPS * 2 + 1 }, (_, i) => {
    const turn = Math.PI + (i / (ARC_STEPS * 2)) * Math.PI
    return [
      x + (Math.cos(turn) * w) / 2,
      spring + (Math.sin(turn) * w) / 2,
    ] as const
  })
  return [x - w / 2, y, ...top.flat(), x + w / 2, y]
}

/** A closed line that goes softly through all the points. */
export const soften = (points: Points): Points => {
  const count = points.length / 2
  const at = (i: number, axis: number) =>
    points[((i + count) % count) * 2 + axis]
  const found: number[] = []
  for (let i = 0; i < count; i += 1) {
    const length = Math.hypot(at(i + 1, 0) - at(i, 0), at(i + 1, 1) - at(i, 1))
    const steps = Math.max(2, Math.ceil(length / 8))
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps
      for (const axis of [0, 1]) {
        const a = at(i - 1, axis)
        const b = at(i, axis)
        const c = at(i + 1, axis)
        const d = at(i + 2, axis)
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
  return found
}

/** A branch along some points, as thick to each side as `widths` says there. */
export const limb = (points: Points, widths: readonly number[]): Points => {
  const last = points.length / 2 - 1
  const left: number[] = []
  const right: number[] = []
  for (let i = 0; i <= last; i += 1) {
    const before = Math.max(0, i - 1) * 2
    const after = Math.min(last, i + 1) * 2
    const along = points[after] - points[before]
    const down = points[after + 1] - points[before + 1]
    const scale = widths[Math.min(i, widths.length - 1)]
    const part = scale / (Math.hypot(along, down) || 1)
    const x = points[i * 2]
    const y = points[i * 2 + 1]
    left.push(x - down * part, y + along * part)
    right.unshift(x + down * part, y - along * part)
  }
  return [...left, ...right]
}

/** From the left to the right edge of a shape in one row, for each part of it. */
export type Spans = Readonly<{
  top: number
  bottom: number
  at: (y: number) => readonly number[]
}>

export const spansOf = (points: Points): Spans => {
  const count = points.length / 2
  let top = Infinity
  let bottom = -Infinity
  for (let i = 0; i < count; i += 1) {
    top = Math.min(top, points[i * 2 + 1])
    bottom = Math.max(bottom, points[i * 2 + 1])
  }
  return {
    top,
    bottom,
    at(y) {
      const crossings: { x: number; way: number }[] = []
      for (let i = 0; i < count; i += 1) {
        const next = ((i + 1) % count) * 2
        const y1 = points[i * 2 + 1]
        const y2 = points[next + 1]
        if (y1 <= y === y2 <= y) continue
        const x1 = points[i * 2]
        const x = x1 + ((y - y1) / (y2 - y1)) * (points[next] - x1)
        crossings.push({ x, way: y2 > y1 ? 1 : -1 })
      }
      crossings.sort((a, b) => a.x - b.x)
      const spans: number[] = []
      let winding = 0
      for (const { x, way } of crossings) {
        if (winding === 0) spans.push(x)
        winding += way
        if (winding === 0) spans.push(x)
      }
      return spans
    },
  }
}
