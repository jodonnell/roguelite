import { Graphics } from "pixi.js"
import type { Hero } from "@/src/sim/hero"
import { INK } from "../look"

/** How large the miller's stone is, and where its middle is as he sits on it. */
const SIZE = 44
const HUB = { x: 4, y: -SIZE }
const SPOKES = 5

/** The furrows of the stone that he rolls on, as they go round with the ground. */
export const createWheel = () => {
  const view = new Graphics()
  let turn = 0
  return {
    view,
    step({ vx }: Hero, isRolling: boolean) {
      view.visible = isRolling
      if (isRolling) turn += vx / SIZE
    },
    draw(x: number, y: number, facing: number) {
      if (!view.visible) return
      view.clear()
      const hub = { x: x + HUB.x * facing, y: y + HUB.y }
      for (let i = 0; i < SPOKES; i += 1) {
        const at = turn + (i / SPOKES) * Math.PI * 2
        const [cos, sin] = [Math.cos(at), Math.sin(at)]
        view
          .moveTo(hub.x + cos * 11, hub.y + sin * 11)
          .lineTo(hub.x + cos * (SIZE - 5), hub.y + sin * (SIZE - 5))
      }
      view.stroke({ color: INK, width: 4 })
    },
  }
}
