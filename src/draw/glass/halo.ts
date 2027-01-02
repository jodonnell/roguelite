import {
  BufferImageSource,
  Container,
  Rectangle,
  type Renderer,
  Sprite,
  Texture,
} from "pixi.js"
import { ahead } from "./ahead"
import HaloWorker from "./haloWorker?worker&inline"
import { HALO_RESOLUTION, type HaloPixels, paintHalo } from "./paintHalo"
import { curveThrough, type Glass, type Pieces } from "./paintPart"
import { createPreloader, type Work } from "./preloader"
import { isShown } from "./shown"
import { createThread } from "./thread"
import { createBandMesh, type Spine } from "../foes/band"

/** How far the glow reaches if nothing else is said. */
const REACH = 28

type Halo = Readonly<{ texture: Texture; left: number; top: number }>

/** Where the pictures go, so that they are there before they are shown. */
let renderer: Renderer | null = null
/** Glass that has a glow of another reach than most. */
const reaches = new Map<Glass, number>()

let paint:
  ((of: Parameters<typeof paintHalo>[0]) => Promise<HaloPixels>) | null = null

function* makeHalo(glass: Glass): Pieces<Halo> {
  const curves = glass.map(({ points, isSharp }) =>
    isSharp ? points : curveThrough(points),
  )
  // Tests draw without other threads, and without glows.
  paint ??= createThread(() => new HaloWorker(), paintHalo)
  let made: HaloPixels | null = null
  while (!made) {
    const reach = reaches.get(glass) ?? REACH
    yield paint({ curves, reach }).then((halo) => {
      made = halo
    })
  }
  const { pixels, width, height, left, top } = made as HaloPixels
  const source = new BufferImageSource({
    resource: pixels,
    width,
    height,
    format: "rgba8unorm",
    alphaMode: "premultiplied-alpha",
  })
  renderer?.texture.initSource(source)
  yield pixels.length
  // It has fewer pixels than units.
  const orig = new Rectangle(
    0,
    0,
    width / HALO_RESOLUTION,
    height / HALO_RESOLUTION,
  )
  return { texture: new Texture({ source, orig }), left, top }
}
const preloader = createPreloader(makeHalo, undefined, ahead)

/** Has the glows made that will be needed later, or that may be seen next. */
export const preloadHalos = (
  pictures: readonly Glass[],
  when: "later" | "next" = "later",
) => {
  for (const glass of pictures) preloader.want(glass, when)
}

export const lacksHalo = () => preloader.isLacking()

/** Goes on making them, for a part of a frame. */
export const makeHalosAhead = (to: Renderer, most: Work) => {
  renderer = to
  preloader.work(most)
}

/**
 * A glow around a piece of glass, to lie behind it. It is white: tint it. Each is
 * made once, on another thread. It is empty until then.
 */
export const createHalo = (glass: Glass, reach?: number): Sprite => {
  if (reach) reaches.set(glass, reach)
  const sprite = new Sprite(Texture.EMPTY)
  preloader.want(
    glass,
    ({ texture, left, top }) => {
      if (sprite.destroyed) return
      sprite.texture = texture
      // So that whoever made it may place it, before it is there as well as later.
      sprite.pivot.set(-left, -top)
    },
    () => isShown(sprite),
  )
  return sprite
}

/** The same around a body that bends: see `foes/band.ts`. It is laid along the same line. */
export const createBandHalo = (glass: Glass, spine: Spine) => {
  const view = new Container()
  const meshes: ReturnType<typeof createBandMesh>[] = []
  preloader.want(
    glass,
    ({ texture }) => {
      if (view.destroyed) return
      const length = spine.long * (spine.xs.length - 1)
      const mesh = createBandMesh(
        texture,
        spine,
        (texture.orig.width - length) / 2,
      )
      mesh.lay()
      meshes.push(view.addChild(mesh))
    },
    () => isShown(view),
  )
  return { view, lay: () => meshes.forEach((mesh) => mesh.lay()) }
}
