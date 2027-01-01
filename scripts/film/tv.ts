import type { Application, Container } from "pixi.js"

/*
 * The picture as small as a TV is from the sofa, for what measures how well one sees
 * somebody in it: `clear.ts` and `why.ts`. Both are to mean the same by it.
 */

export const WIDTH = 480
export const HEIGHT = 270
/** Less than this, of 255 for each color, is no change. */
export const CHANGED = 24
/** In small pixels: so far around it is what it has to stand out from. */
export const AROUND = 12
/** The unevenness around it that is hardly noticed. */
export const EVEN = 7

export type Pixels = Uint8ClampedArray

const canvas = document.createElement("canvas")
Object.assign(canvas, { width: WIDTH, height: HEIGHT })
const context = canvas.getContext("2d", { willReadFrequently: true })
if (!context) throw new Error("There is nothing to draw on")
context.imageSmoothingQuality = "high"

/** What is seen now, but for these. */
export const takePicture = (
  app: Application,
  without: readonly Container[] = [],
): Pixels => {
  for (const one of without) one.renderable = false
  app.render()
  for (const one of without) one.renderable = true
  context.drawImage(app.canvas, 0, 0, WIDTH, HEIGHT)
  return context.getImageData(0, 0, WIDTH, HEIGHT).data
}

export const farApart = (one: Pixels, other: Pixels, i: number) =>
  Math.abs(one[i * 4] - other[i * 4]) +
  Math.abs(one[i * 4 + 1] - other[i * 4 + 1]) +
  Math.abs(one[i * 4 + 2] - other[i * 4 + 2])

const even = (value: number) =>
  value > 0.04045 ? ((value + 0.055) / 1.055) ** 2.4 : value / 12.92
const root = (value: number) =>
  value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116

/** A color as the eye sees it: how light it is, and two numbers for the hue. */
export const labOf = (data: Pixels, i: number) => {
  const [r, g, b] = [0, 1, 2].map((k) => even(data[i * 4 + k] / 255))
  const x = root((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505)
  const y = root(0.2126 * r + 0.7152 * g + 0.0722 * b)
  const z = root((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)] as const
}
