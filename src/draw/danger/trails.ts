import { Container, Graphics, GraphicsContext } from "pixi.js"
import type { Shot } from "@/src/sim/shots"
import { placeOf } from "../between"
import { DANGER, HEAT, RING } from "./hot"

/** A trail is where it was so many steps ago, but no longer than this. */
const STEPS = 9
const LONGEST = 190
/** What is slower than this leaves none. */
const SLOWEST = 1.5
/** How wide it is where it begins, as a part of what flies. */
const WIDE = 0.34

/** One that is 1 long, to the left, and as wide as 1 to each side. */
const taper = (wide: number, long: number) => [0, -wide, -long, 0, 0, wide]
let shape: GraphicsContext | null = null
const trail = () => {
  shape ??= new GraphicsContext()
    .poly(taper(1, 1))
    .fill({ color: DANGER, alpha: 0.95 })
    .poly(taper(0.72, 0.86))
    .fill(RING)
    .poly(taper(0.42, 0.7))
    .fill(HEAT)
  return shape
}

/** Where each thing that hurts has come from: a short tail, hot as it is. */
export const createTrails = () => {
  const view = new Container()
  const shown = new Map<Shot, Graphics>()
  return {
    view,
    draw(shots: readonly Shot[], alpha: number) {
      const flying = new Set(shots)
      for (const [shot, one] of shown) {
        if (flying.has(shot)) continue
        one.destroy()
        shown.delete(shot)
      }
      for (const shot of shots) {
        let one = shown.get(shot)
        if (!one) {
          one = view.addChild(new Graphics(trail()))
          shown.set(shot, one)
        }
        const [x, y] = [shot.x - shot.wasX, shot.y - shot.wasY]
        const fast = Math.hypot(x, y)
        one.visible = fast > SLOWEST && !shot.isDown
        if (!one.visible) continue
        const at = placeOf(shot, alpha)
        one.position.set(at.x, at.y - shot.height / 2)
        one.rotation = Math.atan2(y, x)
        const size = Math.max(30, Math.min(shot.width, shot.height))
        const long = Math.min(LONGEST, fast * Math.min(STEPS, shot.age))
        one.scale.set(size / 2 + long, size * WIDE)
      }
    },
  }
}
