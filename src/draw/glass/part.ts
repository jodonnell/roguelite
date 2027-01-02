import {
  BufferImageSource,
  Container,
  type Mesh,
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
  cutGlass,
  type Cuts,
  sizeOf,
  type Painting,
  type Pieces,
} from "./paintPart"
import { createBandMesh, type Spine } from "../foes/band"
import { ahead } from "./ahead"
import PartWorker from "./partWorker?worker&inline"
import { createThread } from "./thread"
import { createNear } from "./near"
import { canPack, pack, unpack } from "./pack"
import { createPreloader, type Work } from "./preloader"
import { lacksHalo, makeHalosAhead } from "./halo"
import { isShown } from "./shown"
import { createSketch } from "./sketch"
import { paintCuts } from "./window"

type Textures = Readonly<{
  painting: Painting
  normal: Texture
  flash: Texture
  left: number
  top: number
}>

let paint: ((cuts: Cuts) => Promise<Painting>) | null = null

/** What was let go of, packed: it would take far longer to paint it again. */
const packed = new Map<Glass, () => Promise<Painting>>()

/** Packs it, and gives what brings it back. */
const packPainting = ({ normal, flash, ...rest }: Painting) => {
  const parcels = Promise.all([normal, flash].map(pack))
  return async (): Promise<Painting> => {
    const [bright, glaring] = await Promise.all((await parcels).map(unpack))
    return { ...rest, normal: bright, flash: glaring }
  }
}

function* waitFor(coming: Promise<Painting>): Pieces<Painting> {
  let painting: Painting | null = null
  while (!painting) {
    yield coming.then((done) => {
      painting = done
    })
  }
  return painting
}

function* paintElsewhere(glass: Glass): Pieces<Painting> {
  const open = packed.get(glass)
  if (open) return yield* waitFor(open())
  const cuts = yield* cutGlass(glass)
  // Tests draw without other threads, and without glass.
  paint ??= createThread(() => new PartWorker(), paintCuts)
  return yield* waitFor(paint(cuts))
}

function* makeTextures(glass: Glass): Pieces<Textures> {
  const painting = yield* paintElsewhere(glass)
  const { width, height, left, top, ...pixels } = painting
  const textures: Texture[] = []
  for (const [resource, scale] of [
    [pixels.normal, 1],
    [pixels.flash, 2],
  ] as const) {
    const [wide, high] = [Math.ceil(width / scale), Math.ceil(height / scale)]
    const source = new BufferImageSource({
      resource,
      width: wide,
      height: high,
      format: "rgba8unorm",
      alphaMode: "premultiplied-alpha",
      autoGenerateMipmaps: true,
      // Pixi has it sent when it is drawn, and lets go of it a minute after that.
      autoGarbageCollect: true,
    })
    // It is shown in the units of its shapes, and has more pixels than that.
    const perUnit = GLASS_RESOLUTION / scale
    const orig = new Rectangle(0, 0, wide / perUnit, high / perUnit)
    textures.push(new Texture({ source, orig }))
    yield
  }
  const [normal, flash] = textures
  return { painting, normal, flash, left, top }
}

/** Every picture is painted once, however many times it is shown. */
const preloader = createPreloader(makeTextures, undefined, ahead)

/** So many pixels are large. */
const LARGE = 200_000
/**
 * What is near has so many bytes. Rooms have more on the graphics card. What stands in
 * a room and behind all of its doors takes 20 MB, or 70 at most. Foes add some, and all
 * of that mustn't be let go of.
 */
const MOST_NEAR = { card: 70e6, memory: 100e6 }
/** With all of its smaller sizes, a picture takes so much more. */
const SIZES = 4 / 3

/** What may be needed at any moment, and so is never forgotten. */
const lasting = new WeakSet<Glass>()

/** What isn't needed for now, and is packed as soon as it is painted. */
const resting = new Set<Glass>()

/** Packs a picture. If it is still shown somewhere, it is sent again. */
const letGoOf = (glass: Glass) => {
  const known = preloader.get(glass)
  if (!known) return
  const { painting, normal, flash } = known
  if (canPack && !packed.has(glass)) packed.set(glass, packPainting(painting))
  preloader.forget(glass)
  for (const { source } of [normal, flash]) source.unload()
}

/** Packs one that rests. One in a frame isn't felt. */
const packNext = () => {
  for (const glass of resting) {
    if (!preloader.get(glass)) continue
    resting.delete(glass)
    return letGoOf(glass)
  }
}

const near = createNear<Glass>((glass) => {
  const known = preloader.get(glass)
  if (!known) return
  const { normal, flash } = known
  // Large things hardly ever glare, and then it is sent soon enough.
  const isLarge = normal.source.pixelWidth * normal.source.pixelHeight >= LARGE
  const sources = [normal, ...(isLarge ? [] : [flash])].map(
    ({ source }) => source,
  )
  return {
    bytes: sources.reduce(
      (sum, { pixelWidth, pixelHeight }) =>
        sum + pixelWidth * pixelHeight * 4 * SIZES,
      0,
    ),
    send() {
      for (const source of sources) renderer?.texture.initSource(source)
    },
    keep(isKept) {
      for (const source of sources) source.autoGarbageCollect = !isKept
    },
    forget() {
      if (!lasting.has(glass)) letGoOf(glass)
    },
  }
}, MOST_NEAR)
/** Where the pictures go, so that they are there before they are shown. */
let renderer: Renderer | null = null

/**
 * Has pictures painted that will be needed later, and are kept from then on, or that may
 * be seen next. Those are kept for a while: they are to be asked for each time.
 */
export const preloadGlass = (
  pictures: readonly Glass[],
  when: "later" | "next" = "later",
) => {
  for (const glass of pictures) {
    resting.delete(glass)
    preloader.want(glass, when)
    if (when === "next") near.want(glass)
    else lasting.add(glass)
  }
}

/**
 * Says of pictures that they won't be needed for long. What isn't painted yet won't be, and
 * the others wait packed: to unpack one takes a frame or two.
 */
export const restGlass = (pictures: readonly Glass[]) => {
  for (const glass of pictures) lasting.delete(glass)
  for (const glass of preloader.drop(pictures)) resting.add(glass)
}

/** Calls back as soon as a picture is painted, for those who cut it up. */
export const onPainted = (glass: Glass, show: (textures: Textures) => void) =>
  preloader.want(glass, show)

/**
 * What this may take of a frame: more on a page, as little else goes on. What isn't seen
 * yet mustn't be felt. Most pictures are far smaller than a megabyte.
 */
const WORK = {
  page: { ms: 9, unseenMs: 3, mostSent: 3e6 },
  run: { ms: 3, unseenMs: 1, mostSent: 5e5 },
} satisfies Record<string, Work>

/** Whether something is seen that isn't painted yet. */
export const lacksGlass = () => preloader.isLacking() || lacksHalo()

/** Goes on painting what is wanted. Called once in each frame. */
export const paintAhead = (to: Renderer, during: keyof typeof WORK) => {
  renderer = to
  const most = WORK[during]
  // Glows are soon made, and a warning needs them.
  makeHalosAhead(to, {
    ...most,
    ms: most.ms / 2,
    unseenMs: most.unseenMs / 2,
  })
  preloader.work(most)
  near.send(most.mostSent)
  packNext()
}

/** A stiff piece of glass. It turns about the 0, 0 of its shapes. */
export type Part = Readonly<{
  view: Container
  /** Shows it in its own colors, or glaring. */
  flash: (isFlashing: boolean) => void
}>
export type WarmPart = Part &
  Readonly<{
    /** How far it glows warm red from within, from 0 to 1. Its leads stay dark. */
    warm: (part: number) => void
  }>

/** The light behind the glass of whoever is about to strike. */
const WARMTH = "#ff3212"

/** Its glass is shown by itself as soon as it is painted. */
const createGlassView = (
  glass: Glass,
  show: (textures: Textures) => Sprite | MeshRope | Mesh,
): WarmPart => {
  const view = new Container()
  let isGlaring = false
  let turnTo: Part["flash"] = () => {}
  let warmth = 0
  let light: Sprite | MeshRope | Mesh | null = null
  let addLight: (() => Sprite | MeshRope | Mesh) | null = null
  /** Most glass is never warm, so its light is only made when it is needed. */
  const warmUp = () => {
    if (warmth > 0) light ??= addLight?.() ?? null
    if (!light) return
    light.visible = warmth > 0 && !isGlaring
    light.alpha = warmth
  }
  const onDone = (textures: Textures) => {
    if (view.destroyed) return
    const picture = show(textures)
    turnTo = (isFlashing) => {
      picture.texture = isFlashing ? textures.flash : textures.normal
    }
    turnTo(isGlaring)
    view.addChildAt(picture, 0)
    addLight = () => {
      const added = show(textures)
      added.texture = textures.flash
      added.tint = WARMTH
      return view.addChildAt(added, 1)
    }
    warmUp()
  }
  preloader.want(glass, onDone, () => isShown(view))
  return {
    view,
    flash(isFlashing) {
      if (isGlaring === isFlashing) return
      isGlaring = isFlashing
      turnTo(isFlashing)
      warmUp()
    },
    warm(part) {
      if (warmth === part) return
      warmth = part
      warmUp()
    },
  }
}

/** Until it is painted, its shapes are seen in plain colors. */
export const createPart = (glass: Glass): WarmPart => {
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
): WarmPart & Readonly<{ length: number }> => ({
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

/** Glass of one thick piece that bends: see `foes/band.ts`. It is laid again after each change. */
export const createBand = (
  glass: Glass,
  spine: Spine,
): WarmPart & Readonly<{ lay: () => void }> => {
  const meshes: ReturnType<typeof createBandMesh>[] = []
  const part = createGlassView(glass, ({ normal }) => {
    const mesh = createBandMesh(normal, spine)
    mesh.lay()
    meshes.push(mesh)
    return mesh
  })
  return { ...part, lay: () => meshes.forEach((mesh) => mesh.lay()) }
}
