import {
  BufferImageSource,
  Container,
  Rectangle,
  Sprite,
  Texture,
} from "pixi.js"
import { GLINT_WAYS, GLOW_BLOCK, GLOW_EDGE, type Jewel, wayOf } from "./jewel"
import { GLASS_RESOLUTION } from "./paintPart"

/** The glints of each way, and a glow in the stones' own colors. */
export type Lights = Readonly<{
  glints: readonly Texture[]
  glow: Texture
  left: number
  top: number
}>

const sourceOf = (
  resource: Uint8Array<ArrayBuffer>,
  width: number,
  height: number,
) =>
  new BufferImageSource({
    resource,
    width,
    height,
    format: "rgba8unorm",
    alphaMode: "premultiplied-alpha",
    autoGenerateMipmaps: true,
  })

/** All pictures of a part are in one texture, so that few are changed as it is drawn. */
export const texturesOf = (jewel: Jewel) => {
  const { sheet, width, height, each, left, top } = jewel
  const source = sourceOf(sheet, width, height)
  const pictureAt = (i: number) =>
    new Texture({
      source,
      frame: new Rectangle(0, i * each, width, each),
      orig: new Rectangle(
        0,
        0,
        width / GLASS_RESOLUTION,
        each / GLASS_RESOLUTION,
      ),
    })
  const glow = sourceOf(jewel.glow, jewel.glowWidth, jewel.glowHeight)
  const block = GLOW_BLOCK / GLASS_RESOLUTION
  return {
    sources: [source, glow],
    normal: pictureAt(0),
    flash: pictureAt(1),
    lights: {
      glints: Array.from({ length: GLINT_WAYS }, (_, i) => pictureAt(2 + i)),
      glow: new Texture({
        source: glow,
        orig: new Rectangle(
          0,
          0,
          jewel.glowWidth * block,
          jewel.glowHeight * block,
        ),
      }),
      left: left - GLOW_EDGE * block,
      top: top - GLOW_EDGE * block,
    },
  }
}

/** Light falls into the room from here: from the left, and above. */
const FROM = -2.25
/** So far it sways to and fro, and how much of that is one step to the side. */
const SWAY = 0.75
const PER_PIXEL = 0.017
const PER_MS = 0.0011

/** How large a star is painted, and how large it is at most. */
const STAR = 32
const STAR_SIZE = 46
let star: Texture | null = null
/** Four thin points of light. As it isn't solid, it is added to the stone. */
const starOf = () => {
  if (star) return star
  const resource = new Uint8Array(STAR * STAR * 4)
  for (let i = 0; i < STAR * STAR; i += 1) {
    const x = Math.abs(((i % STAR) + 0.5) / STAR - 0.5) * 2
    const y = Math.abs((Math.floor(i / STAR) + 0.5) / STAR - 0.5) * 2
    const arms = Math.max(0, 1 - x - y * 9) + Math.max(0, 1 - y - x * 9)
    const core = Math.max(0, 1 - Math.hypot(x, y) * 3.2)
    resource.fill(255 * Math.min(1, arms + core), i * 4, i * 4 + 3)
  }
  star = new Texture({ source: sourceOf(resource, STAR, STAR) })
  return star
}
/** Of the time, a star is seen this seldom. */
const RARE = 0.93

/**
 * Lets light wander over a picture of stones. It always comes from the same side
 * of the room, whichever way a figure faces, and runs over it as it moves.
 */
export const addLights = (
  view: Container,
  picture: Container,
  { glints, glow, left, top }: Lights,
  sparks: readonly (readonly [number, number])[],
) => {
  const spill = new Sprite({ texture: glow, x: left, y: top })
  view.addChildAt(spill, 0)
  const sprites = glints.map(
    (texture) => new Sprite({ texture, x: picture.x, y: picture.y }),
  )
  sprites.forEach((sprite, i) => view.addChildAt(sprite, 2 + i))
  const stars = sparks.map(([x, y]) => {
    const flash = new Sprite({ texture: starOf(), anchor: 0.5, x, y })
    // Over the picture and its glints, and under all that is fastened to it.
    view.addChildAt(flash, 2 + sprites.length)
    return flash
  })
  const ways = sprites.map((_, i) => [Math.cos(wayOf(i)), Math.sin(wayOf(i))])
  view.onRender = () => {
    const { a, b, c, d, tx, ty } = view.worldTransform
    const angle =
      FROM +
      SWAY * Math.sin(tx * PER_PIXEL + ty * 0.009 + performance.now() * PER_MS)
    const right = Math.cos(angle)
    const down = Math.sin(angle)
    // The same way, as it is seen from the turned and mirrored part.
    const x = a * right + b * down
    const y = c * right + d * down
    const long = Math.hypot(x, y) || 1
    sprites.forEach((sprite, i) => {
      const facing = (x * ways[i][0] + y * ways[i][1]) / long
      sprite.alpha = Math.max(0, facing) ** 1.3
    })
    stars.forEach((flash, i) => {
      const wave = Math.sin(performance.now() * 0.0016 + tx * 0.021 + i * 2.4)
      const much = Math.max(0, (wave - RARE) / (1 - RARE))
      flash.visible = much > 0
      flash.setSize(STAR_SIZE * (0.4 + 0.6 * much))
      flash.alpha = much
    })
  }
}
