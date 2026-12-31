import { BufferImageSource, Container, Sprite, Texture } from "pixi.js"

/** How large the soft spot is painted, and shown before it is stretched. */
const SIZE = 64

let spot: Texture | null = null
/** A soft spot of light. As it isn't solid, it is added to what is behind it. */
const spotOf = () => {
  if (spot) return spot
  const resource = new Uint8Array(SIZE * SIZE * 4)
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    const x = ((i % SIZE) + 0.5) / SIZE - 0.5
    const y = (Math.floor(i / SIZE) + 0.5) / SIZE - 0.5
    const near = Math.max(0, 1 - 4 * (x * x + y * y))
    resource.fill(255 * near * near, i * 4, i * 4 + 3)
  }
  const source = new BufferImageSource({
    resource,
    width: SIZE,
    height: SIZE,
    format: "rgba8unorm",
    alphaMode: "premultiplied-alpha",
  })
  spot = new Texture({ source })
  return spot
}

/** From this high above the floor nothing is seen of it any more. */
const FADES_WITHIN = 220
/** Light comes from the left, so it falls to the right. */
const ASIDE = 0.16
const HIGH = 44

export type Spill = Readonly<{
  view: Container
  /** Where the floor is under a figure, and how far that is below its feet. */
  draw: (x: number, floor: number, above: number, light?: number) => void
}>

/** What light falls through a figure onto the floor, in its own colors. */
export const createSpill = (
  colors: readonly string[],
  width: number,
): Spill => {
  const view = new Container()
  const count = Math.min(3, colors.length)
  for (let i = 0; i < count; i += 1) {
    const sprite = new Sprite({ texture: spotOf(), anchor: 0.5 })
    sprite.tint = colors[i]
    sprite.position.set(
      ((i + 0.5) / count - 0.5 + ASIDE) * width * 1.1,
      9 + i * 3,
    )
    sprite.setSize(width * 0.95, HIGH)
    sprite.alpha = 0.42
    view.addChild(sprite)
  }
  return {
    view,
    draw(x, floor, above, light = 1) {
      const near = Math.max(0, 1 - above / FADES_WITHIN)
      view.visible = near > 0
      if (!view.visible) return
      view.alpha = near * light
      view.position.set(x + above * ASIDE, floor)
      view.scale.x = 1 + (1 - near) * 0.5
    },
  }
}
