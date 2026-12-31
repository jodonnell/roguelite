/*
 * Paints stained glass. Shapes are cut into panes, dark lead runs wherever two
 * panes meet, and light comes through from behind. The recipe is that of
 * `docs/art/`. Cutting asks functions, which can't be sent to another thread. All
 * that comes after it takes nine times as long, and can.
 */

import type { Painted } from "./brush"

/** Tells which pane a place in a shape belongs to: any number for each. */
type Cut = (x: number, y: number) => number

export type Shape = Readonly<{
  /** The outline: x, y, x, y and so on. */
  points: readonly number[]
  /** Each pane has one of these. */
  colors: readonly string[]
  /** Straight from point to point. Otherwise it is a curve through them. */
  isSharp?: boolean
  /** How much light comes through: about 0.9, and from 1.5 on it glows. */
  light?: number
  /** How thick the lead is around it, where 0 is none, and between its own panes. */
  outer?: number
  inner?: number
  cut?: Cut
  /** What is burnt into it with a brush. See `window.ts`, which paints it. */
  painted?: Painted
}>

/** Later shapes lie on top of earlier ones. */
export type Glass = readonly Shape[]

export type Painting = Readonly<{
  /** Four bytes to a pixel, with the alpha already in the colors. */
  normal: Uint8Array<ArrayBuffer>
  /**
   * The same, with a glare behind it for when it is hit. `paintCuts` makes it half as
   * wide and as high.
   */
  flash: Uint8Array<ArrayBuffer>
  /** In pixels. */
  width: number
  height: number
  /** Where the left top is, in the units of the shapes. */
  left: number
  top: number
}>

/**
 * Work that can be left after each of its steps. A step that gives a promise waits
 * for that, and other work can go on meanwhile. One that says "sent" has sent a
 * picture to the graphics card, of which few should go in one frame.
 */
export type Pieces<Result> = Generator<Promise<unknown> | "sent" | void, Result>

/** Pixels for each unit: it is still sharp on the heirs' cards. */
export const GLASS_RESOLUTION = 2

const LIGHT = 0.92
const OUTER = 5.5
const INNER = 3
/** How strongly the light behind shows, as a picture has no glow around it. */
const EXPOSURE = 1.66
const SATURATION = 1.5
export const GLARE = [1.5, 1.42, 1.22] as const
export const LEAD_TINT = [0.95, 0.86, 1.25] as const

/** The same number every time for the same two, from 0 to 1. */
const scatter = (a: number, b = 0): number => {
  let h =
    Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^
    Math.imul(b + 0x7f4a7c15, 0xc2b2ae35)
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  h ^= h >>> 15
  return (h >>> 0) / 2 ** 32
}

const NOISE_SIZE = 256

/** Clouds that repeat, with this many of the largest ones side by side. */
const paintClouds = (
  count: number,
  octaves: number,
  seed: number,
): Float32Array => {
  const clouds = new Float32Array(NOISE_SIZE ** 2)
  let sum = 0
  for (let octave = 0; octave < octaves; octave += 1) sum += 0.55 ** octave
  for (let octave = 0; octave < octaves; octave += 1) {
    const cells = count << octave
    const strength = 0.55 ** octave / sum
    const knots = Float32Array.from({ length: cells * cells }, (_, i) =>
      scatter(i, seed + octave),
    )
    for (let y = 0; y < NOISE_SIZE; y += 1) {
      const down = (y * cells) / NOISE_SIZE
      const row = Math.floor(down)
      const above = row * cells
      const below = ((row + 1) % cells) * cells
      const v = (down - row) ** 2 * (3 - 2 * (down - row))
      for (let x = 0; x < NOISE_SIZE; x += 1) {
        const across = (x * cells) / NOISE_SIZE
        const i = Math.floor(across)
        const next = (i + 1) % cells
        const part = across - i
        const u = part * part * (3 - 2 * part)
        const over = knots[above + i] * (1 - u) + knots[above + next] * u
        const under = knots[below + i] * (1 - u) + knots[below + next] * u
        clouds[y * NOISE_SIZE + x] += strength * (over * (1 - v) + under * v)
      }
    }
  }
  return clouds
}

export const cloudAt = (clouds: Float32Array, x: number, y: number) =>
  clouds[(y & (NOISE_SIZE - 1)) * NOISE_SIZE + (x & (NOISE_SIZE - 1))]

export type Grain = Readonly<{
  broad: Float32Array
  streaks: Float32Array
  fine: Float32Array
}>
/** The unevenness of all glass. It is painted once, with the first picture. */
let grain: Grain | null = null

export const grainOf = (): Grain => {
  grain ??= {
    broad: paintClouds(2, 6, 1),
    streaks: paintClouds(8, 4, 20),
    fine: paintClouds(64, 2, 40),
  }
  return grain
}

export const channelsOf = (color: string) =>
  [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16) / 255)

/** Points along a closed curve through these ones. */
export const curveThrough = (points: readonly number[]): number[] => {
  const count = points.length / 2
  const at = (i: number, axis: number) =>
    points[((i + count) % count) * 2 + axis]
  const curve: number[] = []
  const pieces = 8
  for (let i = 0; i < count; i += 1) {
    for (let piece = 0; piece < pieces; piece += 1) {
      const t = piece / pieces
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
    }
  }
  return curve
}

export type Outlines = Readonly<{
  curves: readonly (readonly number[])[]
  width: number
  height: number
  left: number
  top: number
}>

const outlinesOf = (glass: Glass): Outlines => {
  const curves = glass.map(({ points, isSharp }) =>
    isSharp ? points : curveThrough(points),
  )
  const all = curves.flat()
  const across = all.filter((_, i) => i % 2 === 0)
  const down = all.filter((_, i) => i % 2 === 1)
  const left = Math.floor(Math.min(...across) - OUTER)
  const top = Math.floor(Math.min(...down) - OUTER)
  return {
    curves,
    left,
    top,
    width: Math.ceil(Math.max(...across) + OUTER - left) * GLASS_RESOLUTION,
    height: Math.ceil(Math.max(...down) + OUTER - top) * GLASS_RESOLUTION,
  }
}

/** How large a picture will be, in the units of its shapes. */
export const sizeOf = (glass: Glass) => {
  const { width, height } = outlinesOf(glass)
  return { width: width / GLASS_RESOLUTION, height: height / GLASS_RESOLUTION }
}

export type Pane = Readonly<{
  red: number
  green: number
  blue: number
  light: number
  shape: number
  outer: number
  inner: number
  /** Which way its streaks run, and where in the clouds it was cut from. */
  right: number
  down: number
  offX: number
  offY: number
}>

const createPane = (shape: Shape, number: number, key: number): Pane => {
  const { colors, light = LIGHT, outer = OUTER, inner = INNER } = shape
  const color = colors[Math.floor(scatter(number, key) * colors.length)]
  const bright = 0.86 + 0.28 * scatter(key, number + 5)
  const [red, green, blue] = channelsOf(color).map((value) => value * bright)
  const angle = scatter(key, number + 3) * Math.PI
  return {
    red,
    green,
    blue,
    light,
    shape: number,
    outer,
    inner,
    right: Math.cos(angle),
    down: Math.sin(angle),
    offX: scatter(key, number) * 500,
    offY: scatter(number, key + 1) * 500,
  }
}

/** Where a closed line of points crosses this height, from left to right. */
export const crossingsAt = (curve: readonly number[], y: number): number[] => {
  const found: number[] = []
  for (let i = 0; i < curve.length; i += 2) {
    const next = (i + 2) % curve.length
    const from = curve[i + 1]
    const to = curve[next + 1]
    if (from <= y === to <= y) continue
    const part = (y - from) / (to - from)
    found.push(curve[i] + (curve[next] - curve[i]) * part)
  }
  return found.sort((a, b) => a - b)
}

/** A picture that is cut, but has no lead and no light yet. */
export type Cuts = Readonly<{
  /** Which pane each pixel is in, where 0 is none. */
  places: Uint16Array<ArrayBuffer>
  panes: readonly (Pane | null)[]
  /** As they are in the painting. */
  width: number
  height: number
  left: number
  top: number
  /** What `window.ts` needs to know of its shapes, if a brush goes over them. */
  shapes?: readonly PaintedShape[]
}>

/** The outline of a shape in small steps, and what is burnt into it. */
export type PaintedShape = Readonly<{
  curve: readonly number[]
  painted: Painted
}>

/**
 * How something is painted that says nothing about it: rounded at its rim as far as
 * its size allows, and calm in its middle.
 */
const plainlyPainted = (curve: readonly number[]): Painted => {
  const [wide, high] = [0, 1].map((axis) => {
    const along = curve.filter((_, i) => i % 2 === axis)
    return Math.max(...along) - Math.min(...along)
  })
  const round = Math.max(5, Math.min(24, Math.min(wide, high) * 0.3))
  return { round, relief: 0.8, depth: 0.8, hatch: 0.08 }
}

/** Cuts one picture into its panes, row by row. */
export function* cutGlass(glass: Glass): Pieces<Cuts> {
  const { curves, width, height, left, top } = outlinesOf(glass)
  const places = new Uint16Array(width * height)
  const panes: (Pane | null)[] = [null]
  for (const [number, shape] of glass.entries()) {
    const known = new Map<number, number>()
    for (let row = 0; row < height; row += 1) {
      const y = (row + 0.5) / GLASS_RESOLUTION + top
      const crossings = crossingsAt(curves[number], y)
      for (let i = 0; i < crossings.length; i += 2) {
        const from = Math.round((crossings[i] - left) * GLASS_RESOLUTION)
        const to = Math.round((crossings[i + 1] - left) * GLASS_RESOLUTION)
        for (let column = from; column < to; column += 1) {
          const x = (column + 0.5) / GLASS_RESOLUTION + left
          const key = shape.cut?.(x, y) ?? 0
          let place = known.get(key)
          if (place === undefined) {
            place = panes.length
            panes.push(createPane(shape, number + 1, key))
            known.set(key, place)
          }
          places[row * width + column] = place
        }
      }
      yield
    }
  }
  const cuts = { places, panes, width, height, left, top }
  const shapes = glass.map(({ painted }, i) => ({
    curve: curves[i],
    painted: painted ?? plainlyPainted(curves[i]),
  }))
  return { ...cuts, shapes }
}

type Lead = Readonly<{
  /** The nearest place on a seam for each pixel, and how thick it is there. */
  seamX: Int16Array
  seamY: Int16Array
  thickness: Float32Array
}>

const leadBetween = (a: Pane | null, b: Pane | null): number => {
  if (a && b && a.shape === b.shape) return a.inner
  return (a?.shape ?? 0) > (b?.shape ?? 0) ? (a?.outer ?? 0) : (b?.outer ?? 0)
}

const layLead = ({ places, panes, width, height }: Cuts): Lead => {
  const count = places.length
  const seamX = new Int16Array(count)
  const seamY = new Int16Array(count)
  const thickness = new Float32Array(count)
  /** How far each pixel is from the edge of the lead. */
  const far = new Float32Array(count).fill(Infinity)
  const meet = (i: number, other: number) => {
    if (places[i] === places[other]) return
    const lead = leadBetween(panes[places[i]], panes[places[other]])
    for (const at of [i, other]) {
      thickness[at] = Math.max(thickness[at], lead)
      far[at] = (-thickness[at] * GLASS_RESOLUTION) / 2
      seamX[at] = at % width
      seamY[at] = Math.floor(at / width)
    }
  }
  for (let y = 0; y < height; y += 1) {
    for (let i = y * width; i < (y + 1) * width; i += 1) {
      if (i + 1 < (y + 1) * width) meet(i, i + 1)
      if (i + width < count) meet(i, i + width)
    }
  }

  // Each pixel hears of the nearest seam from those next to it, there and back.
  const hear = (i: number, x: number, y: number, from: number) => {
    if (far[from] === Infinity) return
    const right = seamX[from] - x
    const down = seamY[from] - y
    const now =
      Math.sqrt(right * right + down * down) -
      (thickness[from] * GLASS_RESOLUTION) / 2
    if (now >= far[i]) return
    far[i] = now
    seamX[i] = seamX[from]
    seamY[i] = seamY[from]
    thickness[i] = thickness[from]
  }
  for (const way of [1, -1]) {
    for (let row = 0; row < height; row += 1) {
      const y = way > 0 ? row : height - 1 - row
      const hasBefore = row > 0
      for (let column = 0; column < width; column += 1) {
        const x = way > 0 ? column : width - 1 - column
        const i = y * width + x
        const isInside = column > 0
        if (isInside) hear(i, x, y, i - way)
        if (!hasBefore) continue
        const before = i - way * width
        hear(i, x, y, before)
        if (isInside) hear(i, x, y, before - way)
        if (column < width - 1) hear(i, x, y, before + way)
      }
    }
  }
  return { seamX, seamY, thickness }
}

export const clamp = (value: number) => Math.max(0, Math.min(1, value))

/** How film takes light: it never burns out. Worked out once, as it is slow. */
const TONE_STEPS = 2048
const MOST_LIGHT = 6
const tones = Float32Array.from(
  { length: TONE_STEPS + 1 },
  (_, i) => 1 - Math.exp(-(i / TONE_STEPS) * MOST_LIGHT * EXPOSURE),
)
const toneOf = (light: number) =>
  tones[Math.min(TONE_STEPS, (light * TONE_STEPS) / MOST_LIGHT) | 0]
const bytes = Float32Array.from(
  { length: TONE_STEPS + 1 },
  (_, i) => 255 * (i / TONE_STEPS) ** 0.95,
)
const byteOf = (value: number) =>
  bytes[Math.max(0, Math.min(TONE_STEPS, value * TONE_STEPS + 0.5)) | 0]

/** Turns light into a color of the screen, a little richer than it is. */
export const develop = (
  light: Float32Array,
  alpha: number,
  to: Uint8Array,
  at: number,
) => {
  const red = toneOf(light[0])
  const green = toneOf(light[1])
  const blue = toneOf(light[2])
  const grey = red * 0.3 + green * 0.55 + blue * 0.15
  to[at] = byteOf(grey + (red - grey) * SATURATION) * alpha
  to[at + 1] = byteOf(grey + (green - grey) * SATURATION) * alpha
  to[at + 2] = byteOf(grey + (blue - grey) * SATURATION) * alpha
  to[at + 3] = 255 * alpha
}

const shade = (
  { places, panes, width }: Cuts,
  { seamX, seamY, thickness }: Lead,
  { broad, streaks, fine }: Grain,
): Pick<Painting, "normal" | "flash"> => {
  const normal = new Uint8Array(places.length * 4)
  const flash = new Uint8Array(places.length * 4)
  const light = new Float32Array(3)
  const glare = new Float32Array(3)
  for (let i = 0; i < places.length; i += 1) {
    const pane = panes[places[i]]
    const column = i % width
    const row = (i - column) / width
    const x = column / GLASS_RESOLUTION
    const y = row / GLASS_RESOLUTION
    const toX = x - seamX[i] / GLASS_RESOLUTION
    const toY = y - seamY[i] / GLASS_RESOLUTION
    const half = thickness[i] / 2 || 1
    /** How far it is from the edge of the lead: below zero in the lead. */
    const far = Math.sqrt(toX * toX + toY * toY) - half
    const hasLead = thickness[i] > 0
    const clear = hasLead ? clamp(far * GLASS_RESOLUTION * 0.5 + 0.5) : 1
    const alpha = pane ? 1 : 1 - clear
    if (alpha === 0) continue

    // Lead is round, and shines a little on the side that is up.
    const shine = Math.max(0, -(toX * 0.6 + toY * 0.8) / half)
    const lead = (0.045 + 0.16 * shine * shine) * (1 - clear)
    light.fill(0)
    glare.fill(0)
    if (pane) {
      const { offX, offY, right, down } = pane
      const along = x * right + y * down
      const aside = y * right - x * down
      const uneven =
        1 +
        (cloudAt(streaks, along * 0.35 + offX, aside * 1.5 + offY) - 0.5) *
          0.5 +
        (cloudAt(broad, x * 1.1 + offX, y * 1.1 + offY) - 0.5) * 0.75 +
        (cloudAt(fine, x + offX, y + offY) - 0.5) * 0.18
      const edge = 0.55 + 0.45 * clamp(far / 9)
      const isBevel = far > 0 && far < 1.6
      const slope = (toX + toY) / (Math.abs(toX) + Math.abs(toY) || 1)
      const bevel = isBevel ? (0.5 - 0.5 * slope) * 0.35 : 0
      const through = pane.light * (uneven * edge + bevel)
      const hot = Math.max(0, through - 0.85) * 0.55
      light[0] = pane.red * through + hot * (0.12 + pane.red * 0.8)
      light[1] = pane.green * through + hot * (0.12 + pane.green * 0.8)
      light[2] = pane.blue * through + hot * (0.12 + pane.blue * 0.8)
      const isDark = pane.light < 0.6
      for (let channel = 0; channel < 3; channel += 1) {
        glare[channel] = isDark
          ? light[channel]
          : GLARE[channel] * (0.7 + 0.3 * edge) + light[channel] * 0.5
      }
    }
    for (let channel = 0; channel < 3; channel += 1) {
      const dark = lead * LEAD_TINT[channel]
      light[channel] = dark + light[channel] * clear
      glare[channel] = dark + glare[channel] * clear
    }
    develop(light, alpha, normal, i * 4)
    develop(glare, alpha, flash, i * 4)
  }
  return { normal, flash }
}

/** Lays the lead between the panes, and lets light through them. */
export const colorGlass = (cuts: Cuts): Painting => {
  const { width, height, left, top } = cuts
  const colors = shade(cuts, layLead(cuts), grainOf())
  return { ...colors, width, height, left, top }
}
