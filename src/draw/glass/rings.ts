import { Container, Graphics, type PointData } from "pixi.js"
import { INK } from "../look"
import { createHalo } from "./halo"
import type { Glass } from "./paintPart"
import { ellipse } from "./shapes"

export type Rings = Readonly<{
  view: Container
  /** A ring of panes that flies apart from here, as far as `reach`. */
  ring: (at: PointData, reach: number, colors: readonly string[]) => void
  /** Light that is there at once, and fades. */
  glow: (at: PointData, reach: number, color: string) => void
  step: () => void
  draw: (alpha: number) => void
  clear: () => void
}>

type Ring = PointData & {
  reach: number
  colors: readonly string[]
  turn: number
  age: number
}
type Glow = { sprite: Container; age: number }

const RING_LIFE = 15
const GLOW_LIFE = 13
const GLOW_SIZE = 64
/** How far apart the panes of a ring are, and the least of them. */
const PANE_LENGTH = 62
const LEAST_PANES = 9
/** Each edge of a pane is bent at so many places. */
const BENDS = [0, 0.5, 1]

/** A spot of light, that fades as far as the glow goes. */
const spot: Glass = [{ points: ellipse(0, 0, 14, 14), colors: ["#ffffff"] }]

const createGlow = (): Container => {
  const glow = createHalo(spot, GLOW_SIZE - 14)
  glow.blendMode = "add"
  return new Container({ children: [glow] })
}

/** Rings of glass and flashes of light, wherever something happens. */
export const createRings = (): Rings => {
  const drawing = new Graphics()
  const glowing = new Container()
  const view = new Container({ children: [glowing, drawing] })
  let rings: Ring[] = []
  let glows: Glow[] = []
  /** Those that have faded are used again. */
  const spare: Container[] = [glowing.addChild(createGlow())]
  spare[0].visible = false

  const drawRing = (ring: Ring, alpha: number) => {
    const part = Math.min(1, (ring.age + alpha) / RING_LIFE)
    const far = ring.reach * (1 - (1 - part) ** 3)
    const thick = (0.1 * ring.reach + 7) * (1 - part) ** 0.8
    if (thick < 0.8) return
    const count = Math.max(
      LEAST_PANES,
      Math.round((ring.reach * Math.PI * 2) / PANE_LENGTH),
    )
    const wide = ((Math.PI * 2) / count) * (1 - part * 0.55)
    for (let i = 0; i < count; i += 1) {
      const from = ring.turn + (i / count) * Math.PI * 2
      const points: number[] = []
      for (const bend of BENDS) {
        const way = from + wide * bend
        points.push(
          ring.x + Math.cos(way) * (far + thick / 2),
          ring.y + Math.sin(way) * (far + thick / 2),
        )
      }
      for (const bend of BENDS.toReversed()) {
        const way = from + wide * bend
        points.push(
          ring.x + Math.cos(way) * (far - thick / 2),
          ring.y + Math.sin(way) * (far - thick / 2),
        )
      }
      drawing
        .poly(points)
        .fill(ring.colors[i % ring.colors.length])
        .stroke({ color: INK, width: Math.min(3, thick * 0.4), join: "bevel" })
    }
  }

  return {
    view,
    ring({ x, y }, reach, colors) {
      rings.push({ x, y, reach, colors, turn: Math.random() * 6, age: 1.5 })
    },
    glow({ x, y }, reach, color) {
      const sprite = spare.pop() ?? glowing.addChild(createGlow())
      sprite.visible = true
      sprite.position.set(x, y)
      sprite.scale.set(reach / GLOW_SIZE)
      sprite.tint = color
      glows.push({ sprite, age: 0 })
    },
    step() {
      for (const ring of rings) ring.age += 1
      rings = rings.filter(({ age }) => age < RING_LIFE)
      for (const glow of glows) glow.age += 1
      glows = glows.filter(({ sprite, age }) => {
        if (age < GLOW_LIFE) return true
        sprite.visible = false
        spare.push(sprite)
        return false
      })
    },
    draw(alpha) {
      drawing.clear()
      for (const ring of rings) drawRing(ring, alpha)
      for (const { sprite, age } of glows) {
        sprite.alpha = 0.5 * Math.max(0, 1 - (age + alpha) / GLOW_LIFE) ** 1.6
      }
    },
    clear() {
      for (const glow of glows) glow.age = GLOW_LIFE
      rings = []
    },
  }
}
