import {
  BufferImageSource,
  Container,
  MeshRope,
  type PointData,
  Rectangle,
  type Renderer,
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
import { createSketch } from "./sketch"

type Textures = Readonly<{
  normal: Texture
  flash: Texture
  /** Light that runs through it, one part of a wave in each. */
  runs: readonly Texture[]
  left: number
  top: number
}>

/** Where the pictures go, so that they are there before they are shown. */
let renderer: Renderer | null = null

function* makeTextures(glass: Glass): Pieces<Textures> {
  const { width, height, left, top, normal, flash, runs } =
    yield* paintGlass(glass)
  // It is shown in the units of its shapes, and has more pixels than that.
  const orig = new Rectangle(
    0,
    0,
    width / GLASS_RESOLUTION,
    height / GLASS_RESOLUTION,
  )
  const makeTexture = (resource: Uint8Array<ArrayBuffer>, part = 1) => {
    const source = new BufferImageSource({
      resource,
      width: width * part,
      height: height * part,
      format: "rgba8unorm",
      alphaMode: "premultiplied-alpha",
      autoGenerateMipmaps: true,
    })
    renderer?.texture.initSource(source)
    return new Texture({ source, orig })
  }
  const textures = { normal: makeTexture(normal), flash: makeTexture(flash) }
  yield
  const light: Texture[] = []
  for (const run of runs ?? []) {
    light.push(makeTexture(run, 0.5))
    yield
  }
  return { ...textures, runs: light, left, top }
}

/** Every picture is painted once, however many times it is shown. */
const preloader = createPreloader(makeTextures)

/** Has pictures painted that will be needed later. */
export const preloadGlass = (pictures: readonly Glass[]) => {
  for (const glass of pictures) preloader.want(glass)
}

/** Calls back with its picture as soon as that is painted, for what bends it. */
export const wantTexture = (glass: Glass, show: (texture: Texture) => void) => {
  preloader.want(glass, ({ normal }) => {
    show(normal)
  })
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
  /** Lets light run through flowing glass: once along it for each turn. */
  run: (turn: number) => void
}>

/** Its glass is shown by itself as soon as it is painted. */
const createGlassView = (
  glass: Glass,
  show: (textures: Textures) => Sprite | MeshRope,
): Part => {
  const view = new Container()
  let lights: Sprite[] = []
  let isGlaring = false
  let turnTo: Part["flash"] = () => {}
  preloader.want(glass, (textures) => {
    if (view.destroyed) return
    const picture = show(textures)
    turnTo = (isFlashing) => {
      picture.texture = isFlashing ? textures.flash : textures.normal
    }
    turnTo(isGlaring)
    view.addChildAt(picture, 0)
    if (!(picture instanceof Sprite)) return
    // They have no alpha of their own, so they only add to what is there.
    lights = textures.runs.map(
      (texture) => new Sprite({ texture, x: picture.x, y: picture.y }),
    )
    if (lights.length > 0)
      view.addChildAt(new Container({ children: lights }), 1)
  })
  return {
    view,
    flash(isFlashing) {
      if (isGlaring === isFlashing) return
      isGlaring = isFlashing
      turnTo(isFlashing)
    },
    run(turn) {
      lights.forEach((light, i) => {
        const at = turn - (i / lights.length) * Math.PI * 2
        light.alpha = isGlaring ? 0 : 0.5 + 0.5 * Math.cos(at)
        // What is hardly seen needn't be drawn.
        light.visible = light.alpha > 0.05
      })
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
 * the x axis, and the first point is at their left end.
 */
export const createRibbon = (
  glass: Glass,
  points: PointData[],
): Part & Readonly<{ length: number }> => ({
  length: sizeOf(glass).width,
  ...createGlassView(
    glass,
    ({ normal }) =>
      new MeshRope({
        texture: normal,
        points: points as ConstructorParameters<typeof MeshRope>[0]["points"],
      }),
  ),
})
