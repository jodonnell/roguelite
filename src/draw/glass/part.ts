import {
  CanvasSource,
  Container,
  MeshRope,
  type PointData,
  Sprite,
  Texture,
} from "pixi.js"
import { type Glass, GLASS_RESOLUTION, paintGlass } from "./paint"

type Textures = Readonly<{
  normal: Texture
  flash: Texture
  left: number
  top: number
}>

/** Every picture is painted once, however many times it is shown. */
const painted = new Map<Glass, Textures>()

const texturesOf = (glass: Glass): Textures => {
  const known = painted.get(glass)
  if (known) return known
  const { normal, flash, left, top } = paintGlass(glass)
  const [normalTexture, flashTexture] = [normal, flash].map(
    (resource) =>
      new Texture({
        source: new CanvasSource({
          resource,
          resolution: GLASS_RESOLUTION,
          autoGenerateMipmaps: true,
        }),
      }),
  )
  const textures = { normal: normalTexture, flash: flashTexture, left, top }
  painted.set(glass, textures)
  return textures
}

/** A stiff piece of glass. It turns about the 0, 0 of its shapes. */
export type Part = Readonly<{
  view: Container
  /** Shows it in its own colors, or glaring. */
  flash: (isFlashing: boolean) => void
}>

export const createPart = (glass: Glass): Part => {
  const { normal, flash, left, top } = texturesOf(glass)
  const sprite = new Sprite({ texture: normal, x: left, y: top })
  return {
    view: new Container({ children: [sprite] }),
    flash(isFlashing) {
      sprite.texture = isFlashing ? flash : normal
    },
  }
}

/**
 * Glass that bends along points, as a cape or a tail does. Its shapes lie along
 * the x axis, and the first point is at their left end.
 */
export const createRibbon = (
  glass: Glass,
  points: PointData[],
): Part & Readonly<{ length: number }> => {
  const { normal, flash } = texturesOf(glass)
  const rope = new MeshRope({
    texture: normal,
    points: points as ConstructorParameters<typeof MeshRope>[0]["points"],
  })
  return {
    view: rope,
    length: normal.width,
    flash(isFlashing) {
      rope.texture = isFlashing ? flash : normal
    },
  }
}
