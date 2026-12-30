/*
 * Paints stained glass. Shapes are cut into panes, dark lead runs wherever two
 * panes meet, and light comes through from behind. It is slow and is done once
 * for each picture: see `docs/art/`, where the recipe comes from.
 */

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
  /** How thick the lead is around it, and between its own panes. */
  outer?: number
  inner?: number
  cut?: Cut
}>

/** Later shapes lie on top of earlier ones. */
export type Glass = readonly Shape[]

export type Painting = Readonly<{
  /** With its own colors, and with a glare behind it for when it is hit. */
  normal: HTMLCanvasElement
  flash: HTMLCanvasElement
  /** Where the left top is, in the units of the shapes. */
  left: number
  top: number
}>

/** Pixels for each unit: it is still sharp on the heirs' cards. */
export const GLASS_RESOLUTION = 2

const LIGHT = 0.92
const OUTER = 5.5
const INNER = 3
/** How strongly the light behind shows, as a picture has no glow around it. */
const EXPOSURE = 1.66
const GLARE = [1.5, 1.42, 1.22]
const LEAD_TINT = [0.95, 0.86, 1.25]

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
const createClouds = (count: number, octaves: number, seed: number) => {
  const clouds = new Float32Array(NOISE_SIZE ** 2)
  let strength = 1
  let sum = 0
  for (let octave = 0; octave < octaves; octave += 1) {
    const cells = count << octave
    const at = (i: number, j: number) =>
      scatter((j % cells) * cells + (i % cells), seed + octave)
    for (let y = 0; y < NOISE_SIZE; y += 1) {
      for (let x = 0; x < NOISE_SIZE; x += 1) {
        const across = (x * cells) / NOISE_SIZE
        const down = (y * cells) / NOISE_SIZE
        const i = Math.floor(across)
        const j = Math.floor(down)
        const u = (across - i) ** 2 * (3 - 2 * (across - i))
        const v = (down - j) ** 2 * (3 - 2 * (down - j))
        const over = at(i, j) * (1 - u) + at(i + 1, j) * u
        const under = at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u
        clouds[y * NOISE_SIZE + x] += strength * (over * (1 - v) + under * v)
      }
    }
    sum += strength
    strength *= 0.55
  }
  return (x: number, y: number) =>
    clouds[(y & (NOISE_SIZE - 1)) * NOISE_SIZE + (x & (NOISE_SIZE - 1))] / sum
}

const createGrain = () => ({
  broad: createClouds(2, 6, 1),
  streaks: createClouds(8, 4, 20),
  fine: createClouds(64, 2, 40),
})
let grain: ReturnType<typeof createGrain> | null = null

const channelsOf = (color: string) =>
  [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16) / 255)

/** Points along a closed curve through these ones. */
const curveThrough = (points: readonly number[]): number[] => {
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

const createCanvas = (width: number, height: number) => {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("There is no canvas to paint glass on")
  return { canvas, context }
}

type Pane = Readonly<{
  color: readonly number[]
  light: number
  shape: number
  outer: number
  inner: number
  /** Which way its streaks run, and where in the clouds it was cut from. */
  angle: number
  offX: number
  offY: number
}>

const createPane = (shape: Shape, number: number, key: number): Pane => {
  const { colors, light = LIGHT, outer = OUTER, inner = INNER } = shape
  const color = colors[Math.floor(scatter(number, key) * colors.length)]
  const bright = 0.86 + 0.28 * scatter(key, number + 5)
  return {
    color: channelsOf(color).map((value) => value * bright),
    light,
    shape: number,
    outer,
    inner,
    angle: scatter(key, number + 3) * Math.PI,
    offX: scatter(key, number) * 500,
    offY: scatter(number, key + 1) * 500,
  }
}

type Size = Readonly<{
  width: number
  height: number
  left: number
  top: number
}>

/** Tells for each pixel which pane it is in, where 0 is none. */
const cutPanes = (glass: Glass, curves: number[][], size: Size) => {
  const { width, height, left, top } = size
  const { context } = createCanvas(width, height)
  const places = new Uint16Array(width * height)
  const panes: (Pane | null)[] = [null]
  glass.forEach((shape, number) => {
    const curve = curves[number]
    context.clearRect(0, 0, width, height)
    context.beginPath()
    for (let i = 0; i < curve.length; i += 2) {
      context.lineTo(
        (curve[i] - left) * GLASS_RESOLUTION,
        (curve[i + 1] - top) * GLASS_RESOLUTION,
      )
    }
    context.fill()
    const { data } = context.getImageData(0, 0, width, height)
    const known = new Map<number, number>()
    for (let i = 0; i < places.length; i += 1) {
      if (data[i * 4 + 3] < 128) continue
      const x = (i % width) / GLASS_RESOLUTION + left
      const y = Math.floor(i / width) / GLASS_RESOLUTION + top
      const key = shape.cut?.(x, y) ?? 0
      let place = known.get(key)
      if (place === undefined) {
        place = panes.length
        panes.push(createPane(shape, number + 1, key))
        known.set(key, place)
      }
      places[i] = place
    }
  })
  return { places, panes }
}

const SIDES = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const
const BEFORE = [
  [-1, 0],
  [0, -1],
  [-1, -1],
  [1, -1],
] as const

/** Finds the nearest seam for each pixel, and how thick its lead is. */
const layLead = (
  { places, panes }: ReturnType<typeof cutPanes>,
  { width, height }: Size,
) => {
  const seams = new Int32Array(places.length).fill(-1)
  const thickness = new Float32Array(places.length)
  const thicknessBetween = (a: Pane | null, b: Pane | null) => {
    if (a && b && a.shape === b.shape) return a.inner
    return (a?.shape ?? 0) > (b?.shape ?? 0) ? (a?.outer ?? 0) : (b?.outer ?? 0)
  }
  const isInside = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height
  places.forEach((place, i) => {
    const x = i % width
    const y = Math.floor(i / width)
    for (const [right, down] of SIDES) {
      if (!isInside(x + right, y + down)) continue
      const other = places[i + right + down * width]
      if (other === place) continue
      seams[i] = i
      const lead = thicknessBetween(panes[place], panes[other])
      thickness[i] = Math.max(thickness[i], lead)
    }
  })
  const farFrom = (seam: number, x: number, y: number) =>
    seam < 0
      ? Infinity
      : Math.hypot((seam % width) - x, Math.floor(seam / width) - y) -
        (thickness[seam] * GLASS_RESOLUTION) / 2
  // Once from the left top and once from the right bottom reaches everything.
  for (const way of [1, -1]) {
    for (let n = 0; n < places.length; n += 1) {
      const i = way > 0 ? n : places.length - 1 - n
      const x = i % width
      const y = Math.floor(i / width)
      let best = farFrom(seams[i], x, y)
      for (const [right, down] of BEFORE) {
        if (!isInside(x + right * way, y + down * way)) continue
        const seam = seams[i + (right + down * width) * way]
        const far = farFrom(seam, x, y)
        if (far >= best) continue
        best = far
        seams[i] = seam
      }
    }
  }
  return { seams, thickness }
}

const clamp = (value: number) => Math.max(0, Math.min(1, value))

/** Turns light into a color of the screen, a little richer than it is. */
const develop = (light: readonly number[], to: ImageData, at: number) => {
  const [r, g, b] = light.map((value) => 1 - Math.exp(-value * EXPOSURE))
  const grey = r * 0.3 + g * 0.55 + b * 0.15
  ;[r, g, b].forEach((value, channel) => {
    const rich = clamp(grey + (value - grey) * 1.5)
    to.data[at + channel] = 255 * rich ** 0.95
  })
}

export const paintGlass = (glass: Glass): Painting => {
  grain ??= createGrain()
  const { broad, streaks, fine } = grain
  const curves = glass.map(({ points, isSharp }) =>
    isSharp ? [...points] : curveThrough(points),
  )
  const all = curves.flat()
  const across = all.filter((_, i) => i % 2 === 0)
  const down = all.filter((_, i) => i % 2 === 1)
  const margin = OUTER
  const left = Math.floor(Math.min(...across) - margin)
  const top = Math.floor(Math.min(...down) - margin)
  const width =
    Math.ceil(Math.max(...across) + margin - left) * GLASS_RESOLUTION
  const height = Math.ceil(Math.max(...down) + margin - top) * GLASS_RESOLUTION
  const size: Size = { width, height, left, top }
  const cut = cutPanes(glass, curves, size)
  const { seams, thickness } = layLead(cut, size)

  const normal = createCanvas(width, height)
  const flash = createCanvas(width, height)
  const plain = normal.context.createImageData(width, height)
  const glaring = flash.context.createImageData(width, height)
  cut.places.forEach((place, i) => {
    const pane = cut.panes[place]
    const seam = seams[i]
    const x = i % width
    const y = Math.floor(i / width)
    const seamX = (x - (seam % width)) / GLASS_RESOLUTION
    const seamY = (y - Math.floor(seam / width)) / GLASS_RESOLUTION
    const half = thickness[seam] / 2 || 1
    /** How far it is from the edge of the lead: below zero in the lead. */
    const far = Math.hypot(seamX, seamY) - half
    const clear = clamp(far * GLASS_RESOLUTION * 0.5 + 0.5)
    const alpha = pane ? 1 : 1 - clear
    if (alpha === 0) return

    // Lead is round, and shines a little on the side that is up.
    const shine = Math.max(0, -(seamX * 0.6 + seamY * 0.8) / half)
    const lead = 0.045 + 0.16 * shine ** 2
    const light = [0, 0, 0]
    const glare = [0, 0, 0]
    if (pane) {
      const unitX = x / GLASS_RESOLUTION
      const unitY = y / GLASS_RESOLUTION
      const { offX, offY, angle } = pane
      const along = unitX * Math.cos(angle) + unitY * Math.sin(angle)
      const aside = unitY * Math.cos(angle) - unitX * Math.sin(angle)
      const uneven =
        1 +
        (streaks(along * 0.35 + offX, aside * 1.5 + offY) - 0.5) * 0.5 +
        (broad(unitX * 1.1 + offX, unitY * 1.1 + offY) - 0.5) * 0.75 +
        (fine(unitX + offX, unitY + offY) - 0.5) * 0.18
      const edge = 0.55 + 0.45 * clamp(far / 9)
      const isBevel = far > 0 && far < 1.6
      const slope = (seamX + seamY) / (Math.abs(seamX) + Math.abs(seamY) || 1)
      const bevel = isBevel ? (0.5 - 0.5 * slope) * 0.35 : 0
      const through = pane.light * (uneven * edge + bevel)
      const hot = Math.max(0, through - 0.85) * 0.55
      pane.color.forEach((value, channel) => {
        light[channel] = value * through + hot * (0.12 + value * 0.8)
        glare[channel] =
          pane.light < 0.6
            ? light[channel]
            : GLARE[channel] * (0.7 + 0.3 * edge) + light[channel] * 0.5
      })
    }
    const at = i * 4
    const withLead = (value: number, channel: number) =>
      lead * LEAD_TINT[channel] * (1 - clear) + value * clear
    develop(light.map(withLead), plain, at)
    develop(glare.map(withLead), glaring, at)
    plain.data[at + 3] = glaring.data[at + 3] = alpha * 255
  })
  normal.context.putImageData(plain, 0, 0)
  flash.context.putImageData(glaring, 0, 0)
  return { normal: normal.canvas, flash: flash.canvas, left, top }
}
