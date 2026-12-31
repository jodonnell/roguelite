import type {
  Glass,
  Grain,
  Outlines,
  Painting,
  Pieces,
  Shape,
} from "./paintPart"

/*
 * Paints flowing glass: milky panes in which colors run into each other, cut by
 * long curves. Its streaks follow the lead, as if all of it had been drawn out
 * of one melt, and light runs along them.
 */

/** A color, where it is strongest, and how much light comes through there. */
export type Drop = readonly [
  x: number,
  y: number,
  color: string,
  light?: number,
]

/** A line of lead: a curve through its points, as thick along it as `widths`. */
type Seam = Readonly<{
  points: readonly number[]
  widths?: readonly number[]
}>

export type Flow = Readonly<{
  drops: readonly Drop[]
  seams?: readonly Seam[]
  /** From 0, clear, to 1, as white as milk in places. */
  milk?: number
  /** How strong the streaks are: 1 if it isn't said. */
  streaks?: number
  /** Which way light runs along them. Up if it isn't said. */
  way?: readonly [number, number]
  /** It is gone at the second of these places, and whole at the first. */
  fades?: readonly [x: number, y: number, toX: number, toY: number]
  /** It has no edge, but thins out over so much of its inside. */
  soft?: number
}>

/** Pixels for each unit, as in `paintPart.ts`, and how it takes light. */
type Film = Readonly<{
  resolution: number
  toneOf: (light: number) => number
}>

/** Light runs in so many pictures, each a part of a wave further on. */
const PHASES = 3

/** Light comes from above, and a little from ahead. */
const SUN_X = 0.5
const SUN_Y = -0.866
const LIGHT = 0.95
const OUTER = 5.5
const SATURATION = 1.48
/** How much of the color is left where it is very bright. */
const HUE = 0.72
const GLARE = [1.5, 1.42, 1.22] as const
const LEAD_TINT = [0.95, 0.8, 1.35] as const

/** The way of the glass is worked out in squares this wide, in units. */
const FIELD = 4
/** How far a streak is followed each way, in steps of so many units. */
const STREAK_STEPS = 13
const STREAK_STEP = 1.7
/** From one wave of light to the next, in units. */
const WAVE = 40

const clamp = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value)
const smooth = (value: number) => {
  const part = clamp(value)
  return part * part * (3 - 2 * part)
}
const channelsOf = (color: string) =>
  [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16) / 255)

const NOISE = 255
/** Between the four nearest, or their squares would be seen. */
const cloudAt = (clouds: Float32Array, x: number, y: number) => {
  const column = Math.floor(x)
  const row = Math.floor(y)
  const u = x - column
  const v = y - row
  const above = (row & NOISE) * (NOISE + 1)
  const below = ((row + 1) & NOISE) * (NOISE + 1)
  const left = column & NOISE
  const right = (column + 1) & NOISE
  return (
    (clouds[above + left] * (1 - u) + clouds[above + right] * u) * (1 - v) +
    (clouds[below + left] * (1 - u) + clouds[below + right] * u) * v
  )
}

/** Pieces of straight lines, and how thick lead is at both ends of each. */
type Lines = Readonly<{ data: Float32Array; count: number }>
const STRIDE = 7

const linesOf = (
  points: readonly number[],
  thickAt: (i: number) => number,
  isClosed: boolean,
): number[] => {
  const count = points.length / 2
  const found: number[] = []
  for (let i = 0; i < (isClosed ? count : count - 1); i += 1) {
    const next = (i + 1) % count
    const x = points[i * 2]
    const y = points[i * 2 + 1]
    const right = points[next * 2] - x
    const down = points[next * 2 + 1] - y
    const long = right * right + down * down
    if (long < 1e-6) continue
    found.push(x, y, right, down, 1 / long, thickAt(i), thickAt(next))
  }
  return found
}

const toLines = (numbers: readonly number[]): Lines => ({
  data: Float32Array.from(numbers),
  count: numbers.length / STRIDE,
})

/** A curve through all of these points, from the first to the last. */
const openCurve = ({ points, widths = [0.8, 2.8, 0.8] }: Seam) => {
  const last = points.length / 2 - 1
  const at = (i: number, axis: number) =>
    points[Math.max(0, Math.min(last, i)) * 2 + axis]
  const curve: number[] = []
  const thick: number[] = []
  const pieces = 9
  const total = last * pieces
  for (let step = 0; step <= total; step += 1) {
    const i = Math.min(last - 1, Math.floor(step / pieces))
    const t = step / pieces - i
    for (const axis of [0, 1]) {
      const [a, b, c, d] = [-1, 0, 1, 2].map((by) => at(i + by, axis))
      curve.push(
        0.5 *
          (2 * b +
            (c - a) * t +
            (2 * a - 5 * b + 4 * c - d) * t * t +
            (3 * b - a - 3 * c + d) * t * t * t),
      )
    }
    const along = (step / total) * (widths.length - 1)
    const from = Math.min(widths.length - 2, Math.floor(along))
    thick.push(
      widths[from] + (widths[from + 1] - widths[from]) * (along - from),
    )
  }
  return linesOf(curve, (i) => thick[i] / 2, false)
}

/** It is thick where it is in the shade, and thin where light falls on it. */
const outlineLines = (curve: readonly number[], outer: number) => {
  const count = curve.length / 2
  let area = 0
  for (let i = 0; i < count; i += 1) {
    const next = (i + 1) % count
    area +=
      curve[i * 2] * curve[next * 2 + 1] - curve[next * 2] * curve[i * 2 + 1]
  }
  const side = area > 0 ? 1 : -1
  const thickAt = (i: number) => {
    const before = (i + count - 2) % count
    const after = (i + 2) % count
    const right = curve[after * 2] - curve[before * 2]
    const down = curve[after * 2 + 1] - curve[before * 2 + 1]
    const long = Math.hypot(right, down) || 1
    const toSun = ((down * SUN_X - right * SUN_Y) / long) * side
    return (outer / 2) * (0.92 - 0.34 * toSun)
  }
  return linesOf(curve, thickAt, true)
}

/** A part of the picture, in pixels. */
type Box = Readonly<{
  left: number
  top: number
  width: number
  height: number
}>

/**
 * For each pixel the line that is nearest to it, or -1. `isThick` counts from the
 * edge of the lead instead of its middle.
 */
function* findNearest(
  { data, count }: Lines,
  { width, height }: Box,
  xOf: Float32Array,
  yOf: Float32Array,
  scale: number,
  isThick: boolean,
): Pieces<{ line: Int16Array; far: Float32Array }> {
  const line = new Int16Array(width * height).fill(-1)
  const far = new Float32Array(width * height).fill(1e6)
  const farFrom = (k: number, x: number, y: number) => {
    const at = k * STRIDE
    const toX = x - data[at]
    const toY = y - data[at + 1]
    const right = data[at + 2]
    const down = data[at + 3]
    let part = (toX * right + toY * down) * data[at + 4]
    part = part < 0 ? 0 : part > 1 ? 1 : part
    const offX = toX - right * part
    const offY = toY - down * part
    const away = Math.sqrt(offX * offX + offY * offY)
    if (!isThick) return away
    return away - data[at + 5] - (data[at + 6] - data[at + 5]) * part
  }
  for (let k = 0; k < count; k += 1) {
    const at = k * STRIDE
    const [x, y, right, down] = data.subarray(at, at + 4)
    const fromX = (Math.min(x, x + right) - xOf[0]) * scale - 1.5
    const toX = (Math.max(x, x + right) - xOf[0]) * scale + 1.5
    const fromY = (Math.min(y, y + down) - yOf[0]) * scale - 1.5
    const toY = (Math.max(y, y + down) - yOf[0]) * scale + 1.5
    for (
      let row = Math.max(0, Math.floor(fromY));
      row <= Math.min(height - 1, toY);
      row += 1
    ) {
      for (
        let column = Math.max(0, Math.floor(fromX));
        column <= Math.min(width - 1, toX);
        column += 1
      ) {
        const i = row * width + column
        const now = farFrom(k, xOf[column], yOf[row])
        if (now >= far[i]) continue
        far[i] = now
        line[i] = k
      }
    }
    if (k % 24 === 0) yield
  }
  const hear = (i: number, from: number, x: number, y: number) => {
    const k = line[from]
    if (k < 0 || k === line[i]) return
    const now = farFrom(k, x, y)
    if (now >= far[i]) return
    far[i] = now
    line[i] = k
  }
  for (const way of [1, -1]) {
    for (let n = 0; n < height; n += 1) {
      const row = way > 0 ? n : height - 1 - n
      for (let m = 0; m < width; m += 1) {
        const column = way > 0 ? m : width - 1 - m
        const i = row * width + column
        const x = xOf[column]
        const y = yOf[row]
        if (m > 0) hear(i, i - way, x, y)
        if (n === 0) continue
        const before = i - way * width
        hear(i, before, x, y)
        if (m > 0) hear(i, before - way, x, y)
        if (m < width - 1) hear(i, before + way, x, y)
      }
      yield
    }
  }
  return { line, far }
}

/** Which pixels are inside of a closed line. */
const fillInside = (
  curve: readonly number[],
  { width, height }: Box,
  xOf: Float32Array,
  yOf: Float32Array,
  scale: number,
): Uint8Array => {
  const inside = new Uint8Array(width * height)
  for (let row = 0; row < height; row += 1) {
    const y = yOf[row]
    const found: number[] = []
    for (let i = 0; i < curve.length; i += 2) {
      const next = (i + 2) % curve.length
      const from = curve[i + 1]
      const to = curve[next + 1]
      if (from <= y === to <= y) continue
      const part = (y - from) / (to - from)
      found.push(curve[i] + (curve[next] - curve[i]) * part)
    }
    found.sort((a, b) => a - b)
    for (let i = 0; i < found.length; i += 2) {
      const from = Math.max(0, Math.round((found[i] - xOf[0]) * scale + 0.5))
      const to = Math.min(
        width,
        Math.round((found[i + 1] - xOf[0]) * scale + 0.5),
      )
      inside.fill(1, row * width + from, row * width + Math.max(from, to))
    }
  }
  return inside
}

/** After so many pixels, painting can stop for this frame. */
const PIECE = 16384

/** Numbers the panes: what is left whole by the seams. 0 is none. */
function* findPanes(
  inside: Uint8Array,
  seamFar: Float32Array | null,
  { width, height }: Box,
): Pieces<Uint8Array> {
  const panes = new Uint8Array(width * height)
  if (!seamFar) return inside
  const isOpen = (i: number) => inside[i] && seamFar[i] > 0.1
  const stack: number[] = []
  let count = 0
  let looked = 0
  const goTo = (i: number) => {
    if (i < 0 || i >= panes.length || panes[i] || !isOpen(i)) return
    panes[i] = count
    stack.push(i)
  }
  for (let start = 0; start < panes.length; start += 1) {
    if (panes[start] || !isOpen(start)) continue
    count = Math.min(255, count + 1)
    goTo(start)
    while (stack.length > 0) {
      const i = stack.pop()!
      const column = i % width
      if (column > 0) goTo(i - 1)
      if (column < width - 1) goTo(i + 1)
      goTo(i - width)
      goTo(i + width)
      looked += 1
      if (looked % PIECE === 0) yield
    }
  }
  yield
  // Under the lead, each pane goes on to the next one.
  for (const way of [1, -1]) {
    for (let n = 0; n < panes.length; n += 1) {
      const i = way > 0 ? n : panes.length - 1 - n
      if (panes[i] || !inside[i]) continue
      panes[i] = panes[i - way] || panes[i - way * width] || 0
    }
  }
  return panes
}

type Streaks = Readonly<{
  /** How bright each streak is, about 0, and two waves along it. */
  still: Float32Array
  cos: Float32Array
  sin: Float32Array
  /** What one of these is at a place, in units. */
  at: (map: Float32Array, x: number, y: number) => number
}>

/** Draws the glass out along its lead. Worked out for each whole unit. */
function* drawStreaks(
  inside: Uint8Array,
  rim: Readonly<{ line: Int16Array; far: Float32Array; lines: Lines }>,
  seams: Readonly<{ line: Int16Array; far: Float32Array; lines: Lines }> | null,
  { width, height }: Box,
  scale: number,
  [wayX, wayY]: readonly [number, number],
  noise: Float32Array,
  seed: number,
): Pieces<Streaks> {
  const columns = Math.ceil(width / scale)
  const rows = Math.ceil(height / scale)
  const wide = Math.ceil(columns / FIELD) + 1
  const high = Math.ceil(rows / FIELD) + 1
  let fieldX = new Float32Array(wide * high)
  let fieldY = new Float32Array(wide * high)
  // Turned twice as far, a way and its opposite are the same.
  for (let v = 0; v < high; v += 1) {
    for (let u = 0; u < wide; u += 1) {
      const column = Math.min(width - 1, u * FIELD * scale)
      const row = Math.min(height - 1, v * FIELD * scale)
      const i = row * width + column
      for (const [near, much] of [
        [rim, 0.8],
        [seams, 1.6],
      ] as const) {
        if (!near || near.line[i] < 0) continue
        const at = near.line[i] * STRIDE
        const angle =
          Math.atan2(near.lines.data[at + 3], near.lines.data[at + 2]) * 2
        const strong = much / (Math.max(0, near.far[i]) ** 2 + 6)
        fieldX[v * wide + u] += Math.cos(angle) * strong
        fieldY[v * wide + u] += Math.sin(angle) * strong
      }
    }
  }
  for (let pass = 0; pass < 2; pass += 1) {
    const [softX, softY] = [fieldX.slice(), fieldY.slice()]
    for (let v = 1; v < high - 1; v += 1) {
      for (let u = 1; u < wide - 1; u += 1) {
        const i = v * wide + u
        for (const [from, to] of [
          [fieldX, softX],
          [fieldY, softY],
        ]) {
          to[i] =
            from[i] * 0.4 +
            (from[i - 1] + from[i + 1] + from[i - wide] + from[i + wide]) * 0.15
        }
      }
    }
    fieldX = softX
    fieldY = softY
    yield
  }
  for (let i = 0; i < fieldX.length; i += 1) {
    const angle = Math.atan2(fieldY[i], fieldX[i]) / 2
    const [x, y] = [Math.cos(angle), Math.sin(angle)]
    const side = x * wayX + y * wayY < 0 ? -1 : 1
    fieldX[i] = x * side
    fieldY[i] = y * side
  }

  const still = new Float32Array(columns * rows)
  const cos = new Float32Array(columns * rows)
  const sin = new Float32Array(columns * rows)
  const offX = (seed * 37) & NOISE
  const offY = (seed * 91) & NOISE
  const waves = Array.from({ length: STREAK_STEPS + 1 }, (_, n) => {
    const angle = (n * STREAK_STEP * Math.PI * 2) / WAVE
    const weight = 0.5 + 0.5 * Math.cos((n / (STREAK_STEPS + 1)) * Math.PI)
    return [weight, Math.cos(angle) * weight, Math.sin(angle) * weight] as const
  })
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const pixel =
        Math.min(height - 1, row * scale) * width +
        Math.min(width - 1, column * scale)
      if (!inside[pixel]) continue
      let sum = 0
      let sumCos = 0
      let sumSin = 0
      for (const way of [1, -1]) {
        let x = column
        let y = row
        for (let n = way > 0 ? 0 : 1; n <= STREAK_STEPS; n += 1) {
          const grain = cloudAt(noise, x + offX, y + offY) - 0.5
          const [weight, waveCos, waveSin] = waves[n]
          sum += grain * weight
          sumCos += grain * waveCos
          sumSin += grain * waveSin * way
          const u = Math.max(0, Math.min(wide - 1, Math.round(x / FIELD)))
          const v = Math.max(0, Math.min(high - 1, Math.round(y / FIELD)))
          x += fieldX[v * wide + u] * STREAK_STEP * way
          y += fieldY[v * wide + u] * STREAK_STEP * way
        }
      }
      const i = row * columns + column
      still[i] = sum * 0.5
      cos[i] = sumCos * 0.62
      sin[i] = sumSin * 0.62
    }
    yield
  }
  const at = (map: Float32Array, x: number, y: number) => {
    const column = Math.min(columns - 2, x | 0)
    const row = Math.min(rows - 2, y | 0)
    const [u, v] = [x - column, y - row]
    const i = row * columns + column
    return (
      (map[i] * (1 - u) + map[i + 1] * u) * (1 - v) +
      (map[i + columns] * (1 - u) + map[i + columns + 1] * u) * v
    )
  }
  return { still, cos, sin, at }
}

/** Lays a color with this much alpha over what is there. */
const layOver = (
  to: Uint8Array,
  at: number,
  red: number,
  green: number,
  blue: number,
  alpha: number,
) => {
  const left = 1 - alpha
  to[at] = red * 255 * alpha + to[at] * left
  to[at + 1] = green * 255 * alpha + to[at + 1] * left
  to[at + 2] = blue * 255 * alpha + to[at + 2] * left
  to[at + 3] = 255 * alpha + to[at + 3] * left
}

type Canvas = Readonly<{
  normal: Uint8Array<ArrayBuffer>
  flash: Uint8Array<ArrayBuffer>
  runs: readonly Uint8Array<ArrayBuffer>[]
  runWidth: number
}>

function* paintShape(
  { colors, light = LIGHT, outer = OUTER, flow }: Shape,
  curve: readonly number[],
  number: number,
  { left, top, width: allWide, height: allHigh }: Outlines,
  { broad, fine }: Grain,
  { resolution, toneOf }: Film,
  canvas: Canvas,
): Pieces<void> {
  const across = curve.filter((_, i) => i % 2 === 0)
  const downs = curve.filter((_, i) => i % 2 === 1)
  const [leastX, mostX] = [Math.min(...across), Math.max(...across)]
  const [leastY, mostY] = [Math.min(...downs), Math.max(...downs)]
  const margin = outer / 2 + 5
  const even = (value: number) => Math.floor(value / 2) * 2
  const fromX = Math.max(0, even((leastX - margin - left) * resolution))
  const fromY = Math.max(0, even((leastY - margin - top) * resolution))
  const box: Box = {
    left: fromX,
    top: fromY,
    width:
      Math.min(allWide, Math.ceil((mostX + margin - left) * resolution)) -
      fromX,
    height:
      Math.min(allHigh, Math.ceil((mostY + margin - top) * resolution)) - fromY,
  }
  const { width, height } = box
  const xOf = Float32Array.from(
    { length: width },
    (_, i) => (i + fromX + 0.5) / resolution + left,
  )
  const yOf = Float32Array.from(
    { length: height },
    (_, i) => (i + fromY + 0.5) / resolution + top,
  )
  const {
    drops = [[(leastX + mostX) / 2, (leastY + mostY) / 2, colors[0]] as const],
    seams = [],
    milk = 0.14,
    streaks: strong = 1,
    way = [0, -1] as const,
    fades,
    soft = 0,
  } = flow ?? {}
  const inside = fillInside(curve, box, xOf, yOf, resolution)
  yield
  const rimLines = toLines(outlineLines(curve, outer))
  const rim = {
    ...(yield* findNearest(rimLines, box, xOf, yOf, resolution, false)),
    lines: rimLines,
  }
  const seamLines = toLines(seams.flatMap(openCurve))
  const seam =
    seams.length > 0
      ? {
          ...(yield* findNearest(seamLines, box, xOf, yOf, resolution, true)),
          lines: seamLines,
        }
      : null
  const panes = yield* findPanes(inside, seam?.far ?? null, box)
  yield
  const drawn = yield* drawStreaks(
    inside,
    rim,
    seam,
    box,
    resolution,
    way,
    fine,
    number,
  )

  const spots = drops.map(([x, y, color, much = 1]) => {
    const [red, green, blue] = channelsOf(color)
    return [x, y, red ** 2, green ** 2, blue ** 2, much * light] as const
  })
  const size = Math.max(mostX - leastX, mostY - leastY)
  /** How near to a color it is all its own. */
  const near = (size * 0.12) ** 2 + 4
  const warp = Math.min(34, size * 0.32)
  const middleX = (leastX + mostX) / 2
  const middleY = (leastY + mostY) / 2
  const offX = (number * 53) & NOISE
  const offY = (number * 29) & NOISE
  const { normal, flash, runs, runWidth } = canvas

  for (let row = 0; row < height; row += 1) {
    const y = yOf[row]
    for (let column = 0; column < width; column += 1) {
      const i = row * width + column
      const isIn = inside[i] === 1
      const away = rim.far[i]
      const at = rim.line[i] * STRIDE
      const lines = rimLines.data
      const toX = xOf[column] - lines[at]
      const toY = y - lines[at + 1]
      const part = clamp(
        (toX * lines[at + 2] + toY * lines[at + 3]) * lines[at + 4],
      )
      const half = outer
        ? lines[at + 5] + (lines[at + 6] - lines[at + 5]) * part
        : 0
      const place = ((row + fromY) * allWide + column + fromX) * 4
      /** From the edge of the lead outwards. */
      const out = away - half
      if (!isIn && out > 0.5) {
        // Whatever lies on glass takes some of its light.
        if (outer === 0 || out > 4 || normal[place + 3] === 0) continue
        const shade = 1 - 0.42 * (1 - out / 4) ** 2
        for (let c = 0; c < 3; c += 1) normal[place + c] *= shade
        continue
      }
      const x = xOf[column]
      const offRimX = toX - lines[at + 2] * part
      const offRimY = toY - lines[at + 3] * part
      const seamOut = seam ? seam.far[i] : 1e6
      let alpha = isIn ? 1 : outer ? clamp((half - away) * resolution + 0.5) : 0
      if (soft) alpha *= smooth(away / soft)
      if (fades) {
        const [x0, y0, x1, y1] = fades
        const right = x1 - x0
        const down = y1 - y0
        const gone =
          ((x - x0) * right + (y - y0) * down) / (right ** 2 + down ** 2)
        alpha *= 1 - smooth(gone)
      }
      if (alpha <= 0.003) continue

      const u = column / resolution
      const v = row / resolution
      const streak = drawn.at(drawn.still, u, v) * strong
      const pane = panes[i]
      const cloudX = x + offX + pane * 31
      const cloudY = y + offY + pane * 57
      const cloud = cloudAt(broad, cloudX * 1.3, cloudY * 1.3) - 0.5
      const other = cloudAt(broad, cloudY * 1.1 + 90, cloudX * 1.1 + 40) - 0.5
      // Colors are drawn out into each other, a little further in each pane.
      const tint = ((pane * 0.618) % 1) - 0.5
      const seenX = x + cloud * warp * 1.6 + streak * warp * 0.7 + tint * warp
      const seenY = y + other * warp * 1.6 - streak * warp * 0.7
      let [red, green, blue, much, sum] = [0, 0, 0, 0, 0]
      for (const spot of spots) {
        const off = (seenX - spot[0]) ** 2 + (seenY - spot[1]) ** 2 + near
        const weight = 1 / (off * off)
        red += spot[2] * weight
        green += spot[3] * weight
        blue += spot[4] * weight
        much += spot[5] * weight
        sum += weight
      }
      red = Math.sqrt(red / sum)
      green = Math.sqrt(green / sum)
      blue = Math.sqrt(blue / sum)
      much /= sum
      // Milk hangs in it like smoke.
      const smoke = milk * smooth((cloud + other + streak * 0.5 + 0.12) * 2.4)
      const pale = Math.max(red, green, blue)
      red += (pale * 0.98 - red) * smoke
      green += (pale * 0.95 - green) * smoke
      blue += (pale - blue) * smoke

      // The whole of it is round, and light falls on it from above.
      const round =
        1 +
        (((x - middleX) * SUN_X + (y - middleY) * SUN_Y) / (size || 1)) * 0.42
      const inner = Math.min(away - half, seamOut)
      const edge = soft || !outer ? 1 : 0.5 + 0.5 * smooth(inner / 9 + 0.1)
      const isSunny =
        away > 0
          ? (-(offRimX * SUN_X + offRimY * SUN_Y) / away) * (isIn ? 1 : -1)
          : 0
      const gleam =
        outer && isSunny > 0
          ? isSunny *
            Math.exp(-(((away - half - 2.4) / 1.5) ** 2)) *
            (0.5 + streak * 0.6)
          : 0
      const body =
        much * round * (1 + streak * 0.55 + cloud * 0.4 + tint * 0.22) * edge
      const through = Math.max(0.02, body)
      const hot =
        Math.max(0, through - 0.9) * 0.5 + Math.max(0, gleam) * much * 0.55
      const clear = clamp(
        Math.min(outer ? away - half : 1, seamOut) * resolution + 0.5,
      )
      const isLead = isIn ? 1 - clear : 1

      // Lead is round, and has a cold shine where light falls on it.
      const shine = outer
        ? Math.max(0, (offRimX * SUN_X + offRimY * SUN_Y) / (half || 1)) ** 2
        : 0
      const lead = 0.035 + 0.13 * shine * (away < half ? 1 : 0)
      let r = red * through + hot * (0.1 + red * 0.85)
      let g = green * through + hot * (0.1 + green * 0.85)
      let b = blue * through + hot * (0.12 + blue * 0.85)
      const kept = 1 - isLead
      const glares = much > 0.6
      const glare = [r, g, b].map((value, c) =>
        glares ? GLARE[c] * (0.7 + 0.3 * edge) + value * 0.5 : value,
      )
      r = r * kept + (lead * LEAD_TINT[0] + red * 0.014) * isLead
      g = g * kept + (lead * LEAD_TINT[1] + green * 0.014) * isLead
      b = b * kept + (lead * LEAD_TINT[2] + blue * 0.014) * isLead
      // Film burns out to white. This keeps most of the color in bright light.
      const most = Math.max(r, g, b)
      const whole = (toneOf(most) / (most || 1)) * HUE
      r = toneOf(r) * (1 - HUE) + r * whole
      g = toneOf(g) * (1 - HUE) + g * whole
      b = toneOf(b) * (1 - HUE) + b * whole
      const grey = r * 0.3 + g * 0.55 + b * 0.15
      layOver(
        normal,
        place,
        clamp(grey + (r - grey) * SATURATION),
        clamp(grey + (g - grey) * SATURATION),
        clamp(grey + (b - grey) * SATURATION),
        alpha,
      )
      layOver(
        flash,
        place,
        toneOf(glare[0] * kept + lead * isLead),
        toneOf(glare[1] * kept + lead * isLead),
        toneOf(glare[2] * kept + lead * isLead),
        alpha,
      )

      // The light that runs through it has half as many pixels.
      if ((row | column) & 1) continue
      const runAt =
        (((row + fromY) >> 1) * runWidth + ((column + fromX) >> 1)) * 4
      const cos = drawn.at(drawn.cos, u, v)
      const sin = drawn.at(drawn.sin, u, v)
      const lively = flow ? strong * Math.min(1.3, much) * kept * edge : 0
      for (let phase = 0; phase < PHASES; phase += 1) {
        const turn = (phase / PHASES) * Math.PI * 2
        const wave = cos * Math.cos(turn) + sin * Math.sin(turn)
        const glow = Math.max(0, wave) * lively * 0.5 * alpha
        const run = runs[phase]
        run[runAt] =
          run[runAt] * (1 - alpha) + clamp(red * glow + glow * 0.05) * 255
        run[runAt + 1] =
          run[runAt + 1] * (1 - alpha) + clamp(green * glow + glow * 0.04) * 255
        run[runAt + 2] =
          run[runAt + 2] * (1 - alpha) + clamp(blue * glow + glow * 0.05) * 255
      }
    }
    yield
  }
}

/** Paints one picture, shape by shape, each over those before. */
export function* paintFlow(
  glass: Glass,
  outlines: Outlines,
  grain: Grain,
  film: Film,
): Pieces<Painting> {
  const { curves, width, height, left, top } = outlines
  const runWidth = width / 2
  const canvas: Canvas = {
    normal: new Uint8Array(width * height * 4),
    flash: new Uint8Array(width * height * 4),
    runs: Array.from({ length: PHASES }, () => new Uint8Array(width * height)),
    runWidth,
  }
  for (const [i, shape] of glass.entries()) {
    yield* paintShape(shape, curves[i], i + 1, outlines, grain, film, canvas)
  }
  const { normal, flash, runs } = canvas
  return { normal, flash, runs, width, height, left, top }
}
