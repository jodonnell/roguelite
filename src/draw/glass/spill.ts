import { Container, Sprite, Texture } from "pixi.js"
import { mix } from "../between"

const SIZE = 64
/** How bright the light is around it, and on the floor. */
const AURA = 0.3
const POOL = 0.62
/** How high the pool on the floor is, as a part of its width. */
const FLAT = 0.15
/** How fast the pool comes and goes as it lands and leaps. */
const CHANGE = 0.2

let soft: Texture | null = null
/** One soft round light, that all share. */
const softLight = (): Texture => {
  if (soft) return soft
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = SIZE
  const context = canvas.getContext("2d")
  if (context) {
    const half = SIZE / 2
    const light = context.createRadialGradient(half, half, 0, half, half, half)
    light.addColorStop(0, "rgba(255,255,255,1)")
    light.addColorStop(0.35, "rgba(255,255,255,0.55)")
    light.addColorStop(0.7, "rgba(255,255,255,0.14)")
    light.addColorStop(1, "rgba(255,255,255,0)")
    context.fillStyle = light
    context.fillRect(0, 0, SIZE, SIZE)
  }
  soft = Texture.from(canvas)
  return soft
}

/** The colors that glass throws around it, and down on the floor. */
export type Glow = Readonly<{
  color: string
  floor: string
  /** A lamp on its weapon, and how far that shines. */
  lamp?: Readonly<{ x: number; y: number; reach: number; color: string }>
}>

type Spill = Readonly<{
  view: Container
  step: (isGrounded: boolean) => void
  /** `light` is how brightly it shines just now, from 0 to 1. */
  draw: (x: number, y: number, light: number, alpha: number) => void
}>

/** One soft light, this wide and high. */
const lightOf = (tint: string, wide: number, high: number) => {
  const sprite = new Sprite({ texture: softLight(), anchor: 0.5, tint })
  sprite.blendMode = "add"
  sprite.setSize(wide, high)
  return sprite
}

/** The same, or nothing where there is no page to paint it on. */
export const createLight = (...light: Parameters<typeof lightOf>): Container =>
  typeof document === "undefined" ? new Container() : lightOf(...light)

/** A lamp that shines on whatever it is held to. */
export const createLamp = ({
  x,
  y,
  reach,
  color,
}: NonNullable<Glow["lamp"]>): Container => {
  if (typeof document === "undefined") return new Container()
  const light = lightOf(color, reach * 2, reach * 2)
  light.position.set(x, y)
  return light
}

/** The light that comes out of a figure this wide and high. */
export const createSpill = (
  { color, floor }: Glow,
  width: number,
  height: number,
): Spill => {
  // Without a page there is nothing to paint light on.
  if (typeof document === "undefined") {
    return { view: new Container(), step: () => {}, draw: () => {} }
  }
  const aura = lightOf(color, width * 2.3, height * 1.9)
  const pool = lightOf(floor, width * 2.5, width * 2.5 * FLAT)
  let was = 1
  let now = 1
  return {
    view: new Container({ children: [aura, pool] }),
    step(isGrounded) {
      was = now
      now = Math.max(0, Math.min(1, now + (isGrounded ? CHANGE : -CHANGE)))
    },
    draw(x, y, light, alpha) {
      aura.position.set(x, y - height * 0.5)
      aura.alpha = AURA * light
      pool.position.set(x, y + 7)
      pool.alpha = POOL * light * mix(was, now, alpha)
    },
  }
}
