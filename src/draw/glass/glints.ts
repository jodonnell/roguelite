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

/**
 * Lets light wander over a picture of stones. It always comes from the same side
 * of the room, whichever way a figure faces, and runs over it as it moves.
 */
export const addLights = (
  view: Container,
  picture: Container,
  { glints, glow, left, top }: Lights,
) => {
  const spill = new Sprite({ texture: glow, x: left, y: top })
  view.addChildAt(spill, 0)
  const sprites = glints.map(
    (texture) => new Sprite({ texture, x: picture.x, y: picture.y }),
  )
  sprites.forEach((sprite, i) => view.addChildAt(sprite, 2 + i))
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
  }
}
