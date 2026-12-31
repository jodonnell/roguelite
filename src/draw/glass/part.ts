import {
  BufferImageSource,
  Container,
  MeshRope,
  type PointData,
  Rectangle,
  type Renderer,
  RendererType,
  Sprite,
  Texture,
} from "pixi.js"
import {
  type Glass,
  GLASS_RESOLUTION,
  paintGlass,
  sizeOf,
  type Pieces,
} from "./paintPart"
import { createPreloader } from "./preloader"
import { makeHalosAhead } from "./halo"
import { addLights, type Lights, texturesOf } from "./glints"
import { isJewel, paintJewel, sparksOf } from "./jewel"
import { createSketch } from "./sketch"

type Textures = Readonly<{
  normal: Texture
  flash: Texture
  /** What the room's light does on cut stones, and theirs in the room. */
  lights?: Lights
  left: number
  top: number
}>

/** Where the pictures go, so that they are there before they are shown. */
let renderer: Renderer | null = null

function* makeTextures(glass: Glass): Pieces<Textures> {
  if (isJewel(glass)) {
    const jewel = yield* paintJewel(glass)
    const made = texturesOf(jewel)
    for (const source of made.sources) renderer?.texture.initSource(source)
    yield
    return { ...made, left: jewel.left, top: jewel.top }
  }
  const { width, height, left, top, ...pixels } = yield* paintGlass(glass)
  // It is shown in the units of its shapes, and has more pixels than that.
  const orig = new Rectangle(
    0,
    0,
    width / GLASS_RESOLUTION,
    height / GLASS_RESOLUTION,
  )
  const textures: Texture[] = []
  for (const resource of [pixels.normal, pixels.flash]) {
    const source = new BufferImageSource({
      resource,
      width,
      height,
      format: "rgba8unorm",
      alphaMode: "premultiplied-alpha",
      autoGenerateMipmaps: true,
    })
    renderer?.texture.initSource(source)
    textures.push(new Texture({ source, orig }))
    yield
  }
  const [normal, flash] = textures
  return { normal, flash, left, top }
}

/** Every picture is painted once, however many times it is shown. */
const preloader = createPreloader(makeTextures)

/** Has pictures painted that will be needed later. */
export const preloadGlass = (pictures: readonly Glass[]) => {
  for (const glass of pictures) preloader.want(glass)
}

/** What painting may take of a frame: more on a page, as little else goes on. */
const WORK_MS = { page: 9, run: 4 }

/** Goes on painting what is wanted. Called once in each frame. */
export const paintAhead = (to: Renderer, during: keyof typeof WORK_MS) => {
  renderer = to
  // Glows are soon made, and a warning needs them.
  makeHalosAhead(to, WORK_MS[during] / 2)
  preloader.work(WORK_MS[during])
}

/** A stiff piece of glass. It turns about the 0, 0 of its shapes. */
export type Part = Readonly<{
  view: Container
  /** Shows it in its own colors, or glaring. */
  flash: (isFlashing: boolean) => void
}>

/** Its glass is shown by itself as soon as it is painted. */
const createGlassView = (
  glass: Glass,
  show: (textures: Textures) => Sprite | MeshRope | null,
  isBent = false,
): Part => {
  const view = new Container()
  let isGlaring = false
  let turnTo: Part["flash"] = () => {}
  preloader.want(glass, (textures) => {
    if (view.destroyed) return
    const picture = show(textures)
    if (!picture) return
    turnTo = (isFlashing) => {
      picture.texture = isFlashing ? textures.flash : textures.normal
    }
    turnTo(isGlaring)
    view.addChildAt(picture, 0)
    if (textures.lights && !isBent) {
      addLights(view, picture, textures.lights, sparksOf(glass))
    }
  })
  return {
    view,
    flash(isFlashing) {
      if (isGlaring === isFlashing) return
      isGlaring = isFlashing
      turnTo(isFlashing)
    },
  }
}

/** Until it is painted, its shapes are seen in plain colors. */
export const createPart = (glass: Glass): Part => {
  let sketch: Container | null = null
  const part = createGlassView(glass, ({ normal, left, top }) => {
    sketch?.destroy()
    sketch = null
    return new Sprite({ texture: normal, x: left, y: top })
  })
  if (part.view.children.length === 0) {
    sketch = part.view.addChild(createSketch(glass))
  }
  return part
}

/**
 * Glass that bends along points, as a cape or a tail does. Its shapes lie along
 * the x axis, and the first point is at their left end. Without a graphics card
 * nothing can bend, and trying to draws nothing at all: then it is left out.
 */
export const createRibbon = (
  glass: Glass,
  points: PointData[],
): Part & Readonly<{ length: number }> => ({
  length: sizeOf(glass).width,
  ...createGlassView(
    glass,
    ({ normal }) =>
      renderer?.type === RendererType.CANVAS
        ? null
        : new MeshRope({
            texture: normal,
            points: points as ConstructorParameters<
              typeof MeshRope
            >[0]["points"],
          }),
    true,
  ),
})
