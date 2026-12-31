import { CanvasSource, type Renderer, Sprite, Texture } from "pixi.js"
import { curveThrough, type Glass, type Pieces } from "./paintPart"
import { createPreloader } from "./preloader"

/** It is soft, so it needs few pixels: this many to a unit. */
const RESOLUTION = 0.5
/** How far the glow reaches if nothing else is said, and how many layers it has. */
const REACH = 28
const LAYERS = 12
/** As far as this it is solid, so that it is seen before a bright wall too. */
const SOLID = 5

type Halo = Readonly<{ texture: Texture; left: number; top: number }>

const makeHalo = (glass: Glass, reach: number): Halo => {
  const curves = glass.map(({ points, isSharp }) =>
    isSharp ? points : curveThrough(points),
  )
  const all = curves.flat()
  const across = all.filter((_, i) => i % 2 === 0)
  const down = all.filter((_, i) => i % 2 === 1)
  const left = Math.floor(Math.min(...across) - reach)
  const top = Math.floor(Math.min(...down) - reach)
  const canvas = document.createElement("canvas")
  canvas.width = Math.ceil((Math.max(...across) + reach - left) * RESOLUTION)
  canvas.height = Math.ceil((Math.max(...down) + reach - top) * RESOLUTION)
  const context = canvas.getContext("2d")
  if (context) {
    context.scale(RESOLUTION, RESOLUTION)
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
  }
  const source = new CanvasSource({ resource: canvas, resolution: RESOLUTION })
  return { texture: new Texture({ source }), left, top }
}

/** Where the pictures go, so that they are there before they are shown. */
let renderer: Renderer | null = null
/** Glass that has a glow of another reach than most. */
const reaches = new Map<Glass, number>()
const preloader = createPreloader(function* (glass: Glass): Pieces<Halo> {
  const halo = makeHalo(glass, reaches.get(glass) ?? REACH)
  yield
  renderer?.texture.initSource(halo.texture.source)
  return halo
})

/** Has the glows made that will be needed later. */
export const preloadHalos = (pictures: readonly Glass[]) => {
  for (const glass of pictures) preloader.want(glass)
}

/** Goes on making them, for about so many milliseconds. */
export const makeHalosAhead = (to: Renderer, ms: number) => {
  renderer = to
  preloader.work(ms)
}

/**
 * A glow around a piece of glass, to lie behind it. It is white: tint it. Each is
 * made once, and takes well under a millisecond. It is empty until then.
 */
export const createHalo = (glass: Glass, reach?: number): Sprite => {
  if (reach) reaches.set(glass, reach)
  const sprite = new Sprite(Texture.EMPTY)
  preloader.want(glass, ({ texture, left, top }) => {
    if (sprite.destroyed) return
    sprite.texture = texture
    sprite.position.set(left, top)
  })
  return sprite
}
