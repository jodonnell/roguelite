/** It is soft, so it needs few pixels: this many to a unit. */
export const HALO_RESOLUTION = 0.5
const LAYERS = 12
/** As far as this it is solid, so that it is seen before a bright wall too. */
const SOLID = 5

/** The outlines of a piece of glass, and how far its glow reaches. */
export type Outlines = Readonly<{
  curves: readonly (readonly number[])[]
  reach: number
}>

export type HaloPixels = Readonly<{
  pixels: Uint8Array<ArrayBuffer>
  width: number
  height: number
  left: number
  top: number
}>

const createContext = (width: number, height: number) =>
  typeof document === "undefined"
    ? new OffscreenCanvas(width, height).getContext("2d")
    : Object.assign(document.createElement("canvas"), {
        width,
        height,
      }).getContext("2d", { willReadFrequently: true })

/** A white glow around these outlines, ready for the graphics card. */
export const paintHalo = ({ curves, reach }: Outlines): HaloPixels => {
  const all = curves.flat()
  const across = all.filter((_, i) => i % 2 === 0)
  const down = all.filter((_, i) => i % 2 === 1)
  const left = Math.floor(Math.min(...across) - reach)
  const top = Math.floor(Math.min(...down) - reach)
  const width = Math.ceil(
    (Math.max(...across) + reach - left) * HALO_RESOLUTION,
  )
  const height = Math.ceil((Math.max(...down) + reach - top) * HALO_RESOLUTION)
  const context = createContext(width, height)
  const pixels = new Uint8Array(width * height * 4)
  if (!context) return { pixels, width, height, left, top }
  context.scale(HALO_RESOLUTION, HALO_RESOLUTION)
  context.translate(-left, -top)
  context.lineJoin = "round"
  context.beginPath()
  for (const curve of curves) {
    for (let i = 0; i < curve.length; i += 2) {
      if (i === 0) context.moveTo(curve[0], curve[1])
      else context.lineTo(curve[i], curve[i + 1])
    }
    context.closePath()
  }
  context.strokeStyle = context.fillStyle = "#fff"
  for (let layer = 0; layer <= LAYERS; layer += 1) {
    const part = layer / LAYERS
    context.lineWidth = 2 * (reach + (SOLID - reach) * part)
    context.globalAlpha = part === 1 ? 1 : 0.04 + part * 0.14
    context.stroke()
  }
  context.fill()
  // It is white, so each color is as strong as the glow.
  const { data } = context.getImageData(0, 0, width, height)
  for (let i = 0; i < pixels.length; i += 1) pixels[i] = data[i | 3]
  return { pixels, width, height, left, top }
}
